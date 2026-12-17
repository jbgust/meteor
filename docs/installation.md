---
title: METEOR - Installation et déploiement
description: Installer METEOR sans serveur (AWS S3 + CloudFront, Cloudflare, CircleCI, GitHub) depuis zéro, déployer et dépanner
published: true
date: 2026-12-16T00:00:00.000Z
tags: meteor, terraform, aws, cloudflare, circleci
editor: markdown
dateCreated: 2026-12-16T00:00:00.000Z
---

# METEOR : installation et déploiement

METEOR (branche `serverless`) est un site statique : les calculs et les données sont dans le navigateur. Il n'y a ni
back-end, ni base de données, ni compte utilisateur.

```
navigateur ──HTTPS──▶ CloudFront ──▶ S3 privé
                         ▲
              DNS Cloudflare (« DNS only »)
```

| Environnement | Déployé par | Adresse |
|---|---|---|
| `prod` | tag `X.Y.Z` (sans « v ») | https://rocketry.open-sky.fr |
| `preprod` | push sur `main` | https://preprod.rocketry.open-sky.fr |
| `pr` | push sur une branche avec une PR ouverte (sauf `dependabot/*`) | https://pr-<numéro>.rocketry.open-sky.fr |

Terraform crée l'infrastructure une fois, à la main. Ensuite, CircleCI dépose les fichiers à chaque déploiement.
Détails techniques : `infra/README.md` dans le dépôt `jbgust/meteor`.

## 1. Lancer METEOR en local

Prérequis : Node.js 22.12 ou plus. Aucune variable d'environnement.

```sh
cd front-end
npm install
npm run dev        # http://localhost:8080
```

Tests (Cypress se lance sur le build) :

```sh
npm run lint
npm run test-unit
npm run build
npm run preview -- --port 8080 &
npm run cypress-run
```

## 2. Prérequis de l'infrastructure

- Terraform 1.10 ou plus, et AWS CLI.
- Un compte AWS, avec un profil local (`~/.aws/`) qui a les droits d'administration.
- La zone `open-sky.fr` chez Cloudflare.
- Le dépôt `jbgust/meteor` relié à CircleCI.

Toutes les ressources AWS sont en `us-east-1`.

## 3. Secrets et valeurs de configuration

Créer `infra/.env.local`. Ce fichier est ignoré par git et ne doit jamais être publié, y compris sur ce wiki :

```sh
AWS_PROFILE=<profil AWS>
CLOUDFLARE_API_TOKEN=<jeton>
```

Le jeton Cloudflare a un seul droit, « Zone > DNS > Edit », sur la zone `open-sky.fr` seulement.

Vérifier les valeurs non secrètes, qui sont dans le dépôt :

| Valeur | Fichier (dans `infra/terraform/`) | Où la trouver |
|---|---|---|
| Bucket des états Terraform | `shared/shared.s3.tfbackend`, `env/*.s3.tfbackend` | nom choisi à l'étape 4 |
| Zone Cloudflare | `env/common.tfvars` | Cloudflare, page Overview de la zone |
| Organisation CircleCI | `env/common.tfvars`, `shared/shared.tfvars` | Organization Settings > Overview |
| Projet CircleCI | `env/common.tfvars` | Project Settings > Overview |

Charger les variables dans le terminal, depuis la racine du dépôt. À refaire dans chaque nouveau terminal :

```sh
set -a; . infra/.env.local; set +a
```

## 4. Créer le bucket des états Terraform

```sh
BUCKET=rocketry-open-sky-state
aws s3api create-bucket --bucket $BUCKET --region us-east-1
aws s3api put-bucket-versioning --bucket $BUCKET --versioning-configuration Status=Enabled
aws s3api put-public-access-block --bucket $BUCKET --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

Vérifier : la première commande doit répondre `Enabled`, la seconde quatre fois `true`.

```sh
aws s3api get-bucket-versioning --bucket $BUCKET
aws s3api get-public-access-block --bucket $BUCKET
```

## 5. Ressources communes (une fois par compte AWS)

```sh
cd infra/terraform/shared
terraform init -backend-config=shared.s3.tfbackend
terraform apply -var-file=shared.tfvars
cd ..
```

Si le compte a déjà un fournisseur OIDC GitHub (`EntityAlreadyExists`), mettre
`create_github_oidc_provider = false` dans `shared.tfvars` et relancer.

## 6. Les trois environnements

**Respecter l'ordre `prod`, puis `preprod`, puis `pr` :**

- `prod` crée le CNAME de validation du certificat, que `pr` utilise aussi ;
- `pr` crée le CNAME `*.rocketry`, qui empêcherait ensuite de créer `preprod`.

Pour chacun, depuis `infra/terraform` :

```sh
ENV=prod   # puis preprod, puis pr
terraform init -reconfigure -backend-config=env/$ENV.s3.tfbackend
terraform plan -var-file=env/common.tfvars -var-file=env/$ENV.tfvars -out=$ENV.tfplan
terraform apply $ENV.tfplan
terraform output
```

- Ne jamais oublier `init -reconfigure` en changeant d'environnement : sinon, les valeurs de l'un s'appliquent à
  l'état de l'autre.
- Lire le plan avant d'appliquer. À la première installation : `0 to change, 0 to destroy`.
- L'`apply` dure plusieurs minutes (certificat, puis CloudFront).
- Garder les sorties pour les étapes 7 et 8.

Une adresse `prod` ou `preprod` qui répond 403 est normale tant que rien n'est déployé.

## 7. Contextes CircleCI

Dans Organization Settings > Contexts, créer `meteor-prod`, `meteor-preprod` et `meteor-pr`, chacun avec ces cinq
variables, prises dans `terraform output` de l'environnement :

| Variable | Sortie Terraform |
|---|---|
| `AWS_ROLE_ARN` | `circleci_role_arn` |
| `AWS_REGION` | `aws_region` |
| `S3_BUCKET` | `s3_bucket` |
| `CLOUDFRONT_DISTRIBUTION_ID` | `cloudfront_distribution_id` |
| `SITE_URL` | `site_url` (pour `pr`, garder le `*`) |

Dans Project Settings > Advanced, désactiver « Only build pull requests ». Aucune clé AWS n'est à enregistrer :
CircleCI obtient un accès temporaire par OIDC.

## 8. Variables GitHub

Dans Settings > Secrets and variables > Actions, onglet **Variables** (pas Secrets), section **Repository
variables**. Les valeurs viennent de l'environnement `pr` :

| Variable | Sortie Terraform |
|---|---|
| `AWS_CLEANUP_ROLE_ARN` | `github_cleanup_role_arn` |
| `AWS_REGION` | `aws_region` |
| `PR_S3_BUCKET` | `s3_bucket` |

Elles servent à la GitHub Action qui supprime le site d'une PR à sa fermeture.

## 9. Déployer

| Pour déployer | Faire |
|---|---|
| une PR | ouvrir la PR, puis pousser un commit ou relancer le pipeline |
| la préproduction | fusionner dans `main` |
| la production | `git tag X.Y.Z` puis `git push origin X.Y.Z` (sans « v » : les tags `v*` sont ceux de l'application avec serveur) |

Le déploiement ne part que si le lint, les tests unitaires, le build et Cypress passent.

À vérifier après une première installation, sur une PR de test :

1. l'accueil et `/motorDesign` s'affichent, même après un rechargement de la page ;
2. `https://www.rocketry.open-sky.fr` répond 404 ;
3. à la fermeture de la PR, l'action « Nettoyage de l'environnement de PR » passe au vert.

## 10. Dépannage

| Symptôme | Cause et solution |
|---|---|
| `CNAMEAlreadyExists` à la création de `preprod` | `pr` a été créé avant : voir ci-dessous |
| Certificat en attente plus de 15 minutes | le CNAME de validation (`_….rocketry`) manque chez Cloudflare ; pour `pr`, il est créé par `prod` |
| Erreur 403 de Cloudflare pendant l'`apply` | droits du jeton : « Zone > DNS > Edit » sur `open-sky.fr` |
| `Your account must be verified` | compte AWS récent : ouvrir un ticket au support AWS, puis refaire `plan` et `apply` |
| CircleCI : `AssumeRoleWithWebIdentity` refusé | comparer les identifiants CircleCI de `env/common.tfvars` ; `prod` n'accepte que les tags `X.Y.Z`, `preprod` que `main` |
| CircleCI : « Pas de PR ouverte » | la PR a été ouverte après le push : relancer le pipeline |
| Action de nettoyage « skipped » | `AWS_CLEANUP_ROLE_ARN` absente des *Repository variables* |
| Une PR répond 403 | pas encore déployée, ou déjà nettoyée |

**`CNAMEAlreadyExists` sur `preprod`.** `*.rocketry` fait pointer `preprod.rocketry` vers la distribution de `pr`.

1. Dans Cloudflare, créer un CNAME provisoire `preprod.rocketry` vers `open-sky.fr`, en « DNS only ».
2. Attendre 5 minutes, puis créer la distribution seule :
   ```sh
   terraform init -reconfigure -backend-config=env/preprod.s3.tfbackend
   terraform apply -target=aws_cloudfront_distribution.site -var-file=env/common.tfvars -var-file=env/preprod.tfvars
   ```
3. Supprimer le CNAME provisoire, puis refaire un `plan` et un `apply` complets.

## 11. Précautions

- Ne pas détruire `prod` seul : le certificat de `pr` a besoin de son CNAME de validation pour se renouveler.
- Ne jamais publier `infra/.env.local`, un état (`*.tfstate`) ou un plan (`*.tfplan`).
- Un secret publié par erreur se révoque : le retirer du dépôt ne suffit pas.
- L'application avec serveur continue sur `master` (tags `vX.Y.Z`) : ne pas fusionner `main` dans `master`, ni
  supprimer les variables CircleCI dont `master` se sert encore (`USER_METEOR_PASSWORD`, clé SSH).
