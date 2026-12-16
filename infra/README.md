# Infrastructure de METEOR sans serveur (Terraform, AWS, Cloudflare)

```
navigateur ──HTTPS──▶ CloudFront ──OAC──▶ S3 privé (front-end/dist)
                         ▲
          DNS Cloudflare (« DNS only ») : rocketry, preprod.rocketry, *.rocketry
```

| Environnement | Déployé par | Adresse | État Terraform |
|---|---|---|---|
| `prod` | tag `v*` | `rocketry.open-sky.fr` | `meteor/prod.tfstate` |
| `preprod` | push sur `master` | `preprod.rocketry.open-sky.fr` | `meteor/preprod.tfstate` |
| `pr` | push sur une branche avec PR (sauf `dependabot/*`) | `pr-<numéro>.rocketry.open-sky.fr` | `meteor/pr.tfstate` |
| `shared` | une fois | fournisseurs OIDC CircleCI et GitHub, budget | `meteor/shared.tfstate` |

Toutes les ressources régionales (buckets, état Terraform) sont en **us-east-1**, la région imposée par CloudFront
pour les certificats ACM.

Chaque environnement a son bucket S3 privé, sa distribution CloudFront, son certificat ACM (gratuit, en
us-east-1) et son enregistrement DNS. L'environnement `pr` sert **toutes les PR** avec une seule distribution
(certificat et CNAME `*.rocketry.open-sky.fr`) : une CloudFront Function sert `pr-1635.rocketry.open-sky.fr` depuis
le dossier `pr-1635/` du bucket. Une PR ne crée donc rien dans Terraform : on dépose ses fichiers, c'est tout.

Terraform ne dépose pas les fichiers du site : CircleCI le fait avec `aws s3 sync`, voir plus bas.

## Fichiers

```
infra/terraform/
├── shared/            fournisseurs OIDC (un par compte), budget facultatif
├── *.tf               un environnement : bucket, certificat, CloudFront, DNS, rôles IAM
└── env/
    ├── common.tfvars  zone Cloudflare, identifiants CircleCI, dépôt GitHub
    ├── prod.tfvars, preprod.tfvars, pr.tfvars
    └── *.s3.tfbackend emplacement de l'état de chaque environnement
```

Les valeurs `CHANGE-ME` sont à remplacer (aucune n'est secrète) : bucket des états, identifiant de la zone
Cloudflare, identifiant de l'organisation CircleCI.

## Secrets

- Accès AWS : profil de `~/.aws/`, nommé dans `infra/.env.local` (`AWS_PROFILE`).
- Jeton Cloudflare : `CLOUDFLARE_API_TOKEN` dans `infra/.env.local`, droit « Zone > DNS > Edit » sur
  `open-sky.fr` seulement.
- `infra/.env.local`, les états (`*.tfstate`), les plans et `*.local.tfvars` ne sont jamais commités.
- Charger les variables sans les afficher : `set -a; . infra/.env.local; set +a`.
- CircleCI et GitHub n'ont **aucun secret** : ils assument un rôle IAM par OIDC.

## Mise en place (une fois)

1. **Bucket des états** (versionné, privé), puis reporter son nom dans `shared/shared.s3.tfbackend` et
   `env/*.s3.tfbackend` :
   ```
   aws s3api create-bucket --bucket <bucket> --region us-east-1   # pas de LocationConstraint en us-east-1
   aws s3api put-bucket-versioning --bucket <bucket> --versioning-configuration Status=Enabled
   aws s3api put-public-access-block --bucket <bucket> --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
   ```
2. **Ressources communes** :
   ```
   cd infra/terraform/shared
   terraform init -backend-config=shared.s3.tfbackend
   terraform apply -var-file=shared.tfvars
   ```
   Si le compte a déjà un fournisseur OIDC `token.actions.githubusercontent.com` : `create_github_oidc_provider = false`.
3. **Chaque environnement** (`prod`, `preprod`, `pr`), depuis `infra/terraform` :
   ```
   terraform init -reconfigure -backend-config=env/<env>.s3.tfbackend
   terraform plan  -var-file=env/common.tfvars -var-file=env/<env>.tfvars -out=<env>.tfplan
   terraform apply <env>.tfplan
   terraform output
   ```
   La validation du certificat attend que Cloudflare publie l'enregistrement : quelques minutes.
4. **Contextes CircleCI** `meteor-prod`, `meteor-preprod` et `meteor-pr`, avec les sorties de chaque environnement :
   `AWS_ROLE_ARN` (`circleci_role_arn`), `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL`.
5. **Variables du dépôt GitHub** (Settings > Secrets and variables > Actions > *Variables*, pas des secrets) pour la
   GitHub Action de nettoyage : `AWS_CLEANUP_ROLE_ARN` (`github_cleanup_role_arn` de `pr`), `AWS_REGION`,
   `PR_S3_BUCKET` (`s3_bucket` de `pr`).

## CNAME de validation commun à `prod` et `pr`

ACM demande le même CNAME de validation pour `rocketry.open-sky.fr` et `*.rocketry.open-sky.fr` : `prod` seul le gère.
Il doit rester en place, même sans `prod` : le certificat de `pr` en dépend pour se renouveler.

`pr` ayant été créé en premier, transférer l'enregistrement **avant tout autre `apply` de `pr`** (qui le supprimerait
de Cloudflare), une seule fois, depuis `infra/terraform`, variables de `infra/.env.local` chargées :

```
terraform init -reconfigure -backend-config=env/pr.s3.tfbackend
RECORD_ID=$(terraform state show -no-color 'cloudflare_dns_record.certificate_validation["*.rocketry.open-sky.fr"]' | awk '$1 == "id" { gsub(/"/, "", $3); print $3 }')
echo "$RECORD_ID"   # 32 caractères hexadécimaux, sinon s'arrêter là
ZONE_ID=$(awk -F'"' '/^cloudflare_zone_id/ { print $2 }' env/common.tfvars)

terraform init -reconfigure -backend-config=env/prod.s3.tfbackend
terraform import -var-file=env/common.tfvars -var-file=env/prod.tfvars 'cloudflare_dns_record.certificate_validation["rocketry.open-sky.fr"]' "$ZONE_ID/$RECORD_ID"

# seulement si l'import a réussi
terraform init -reconfigure -backend-config=env/pr.s3.tfbackend
terraform state rm 'cloudflare_dns_record.certificate_validation["*.rocketry.open-sky.fr"]'
terraform plan -var-file=env/common.tfvars -var-file=env/pr.tfvars   # rien à détruire
```

## Accès des pipelines

- **CircleCI** : le job doit utiliser le jeton **`$CIRCLE_OIDC_TOKEN_V3`**. Le rôle vérifie l'organisation, le projet,
  le dépôt (`checkout-source`, `config-source`) et la référence git :
  - `prod` : tags `refs/tags/v*` seulement ;
  - `preprod` : `refs/heads/master` seulement ;
  - `pr` : toute branche du dépôt, limité aux dossiers `pr-*` du bucket des PR.
- **GitHub Actions** : le rôle de nettoyage n'accepte que les workflows `pull_request` de `jbgust/meteor`
  (`sub = repo:jbgust/meteor:pull_request`) et ne peut que lister et supprimer les dossiers `pr-*`.

## Déposer le site (jobs CircleCI, à écrire)

Les fichiers de `assets/` ont un nom haché par Vite : en cache un an. Les autres (`index.html`…) sont revérifiés à
chaque visite : une nouvelle version est visible sans attendre l'invalidation.

```sh
# prod, preprod : PREFIX="" ; pr : PREFIX="pr-${CIRCLE_PULL_REQUEST##*/}/"
aws s3 sync front-end/dist/assets "s3://$S3_BUCKET/${PREFIX}assets" --delete --cache-control "public, max-age=31536000, immutable"
aws s3 sync front-end/dist "s3://$S3_BUCKET/${PREFIX}" --delete --exclude "assets/*" --cache-control "no-cache"
aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --paths "/${PREFIX}*"   # prod, preprod : "/*"
```

Le chemin d'invalidation d'une PR (`/pr-<n>/*`, chemin réécrit par la fonction, ou `/*`) est à vérifier au premier
déploiement ; avec les en-têtes ci-dessus, elle est de toute façon facultative.

## À savoir

- Un hôte `*.rocketry.open-sky.fr` qui n'est pas `pr-<numéro>` reçoit une 404. Une PR sans dossier (pas encore
  déployée, ou nettoyée) reçoit une erreur 403 de S3.
- `preprod.rocketry.open-sky.fr` a sa propre distribution : CloudFront et le DNS donnent la priorité au nom exact sur
  le wildcard.
- Préproduction et PR envoient `X-Robots-Tag: noindex` : elles ne sont pas indexées.
- HSTS n'inclut pas les sous-domaines (`include_subdomains = false`).
