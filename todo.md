# Reste à faire : déploiement S3 + CloudFront de METEOR sans serveur

Tout est écrit sur la branche `serverless` ; rien n'est encore appliqué ni configuré. Détails : `infra/README.md`,
section « Déploiement S3 + CloudFront » de `SERVERLESS.md`.

| Environnement | Déclencheur | Adresse |
|---|---|---|
| prod | tag `v*` | https://rocketry.open-sky.fr |
| preprod | push sur `master` | https://preprod.rocketry.open-sky.fr |
| pr | push sur une branche avec PR (sauf `dependabot/*`) | https://pr-<numéro>.rocketry.open-sky.fr |

## 0. Récupérer le travail

- [x] Récupérer la branche `serverless` dans l'IDE.
- [ ] Remettre la GitHub Action à sa place (le jeton de dev-factory-ia n'a pas le droit `workflow`) :
      `mkdir -p .github/workflows && git mv infra/github/cleanup-pr-environment.yml .github/workflows/`, commiter et
      pousser avec ses propres identifiants.

## 1. Préparer (valeurs non secrètes, à commiter)

- [ ] Créer le bucket des états Terraform (versionné, privé) : commandes dans `infra/README.md`, étape 1.
- [x] Remplacer les `CHANGE-ME` :
  - [x] nom du bucket des états : `infra/terraform/shared/shared.s3.tfbackend`, `infra/terraform/env/*.s3.tfbackend` ;
  - [x] identifiant de la zone Cloudflare `open-sky.fr` : `infra/terraform/env/common.tfvars` ;
  - [x] identifiant de l'organisation CircleCI (Organization Settings > Overview) : `env/common.tfvars` et
        `shared/shared.tfvars`.
- [ ] Vérifier `circleci_project_id` dans `env/common.tfvars` (`5a3dad23-…`, Project Settings > Overview).

## 2. Secrets (jamais commités)

- [x] `infra/.env.local` : `AWS_PROFILE=…` et `CLOUDFLARE_API_TOKEN=…`.
- [ ] Jeton Cloudflare limité à « Zone > DNS > Edit » sur `open-sky.fr`.
- [ ] Facultatif : `infra/terraform/shared/shared.local.tfvars` avec `budget_alert_email`, passé en plus de
      `-var-file=shared.tfvars`.

## 3. Appliquer le Terraform

- [x] `shared` : fournisseurs OIDC CircleCI et GitHub. Si le compte a déjà `token.actions.githubusercontent.com` :
      `create_github_oidc_provider = false`.
- [x] `pr` en premier (pour essayer sans toucher à la préproduction ni à la prod).
- [x] Transférer le CNAME de validation de `pr` vers `prod`, avant tout autre `apply` de `pr` : `infra/README.md`,
      « CNAME de validation commun à `prod` et `pr` ».
- [ ] `preprod`.
- [ ] `prod` (après le transfert du CNAME).
- [ ] Vérifier que les certificats sont validés (quelques minutes) et que les CNAME sont en « DNS only » (gris).
- [ ] Noter les sorties (`terraform output`) de chaque environnement.

## 4. Configurer CircleCI et GitHub

- [ ] Contextes CircleCI `meteor-prod`, `meteor-preprod`, `meteor-pr` : `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`,
      `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL` (sorties Terraform de l'environnement).
- [ ] Facultatif : restreindre le contexte `meteor-prod` aux tags `v*` (restriction par expression). Le rôle IAM le
      fait déjà par le jeton OIDC.
- [ ] Variables du dépôt GitHub (Actions > *Variables*, pas des secrets) : `AWS_CLEANUP_ROLE_ARN`
      (`github_cleanup_role_arn` de `pr`), `AWS_REGION`, `PR_S3_BUCKET` (`s3_bucket` de `pr`).
- [ ] CircleCI : vérifier que « Only build pull requests » est désactivé et que `CIRCLE_PULL_REQUEST` est bien fourni
      (selon l'intégration GitHub du projet : OAuth ou GitHub App).
- [ ] Supprimer les anciennes variables du projet CircleCI (compte de test) et la clé SSH vers open-sky.fr.

## 5. Premiers déploiements

- [ ] Ouvrir une PR de test depuis une branche, pousser : `front-deploy-pr` doit déployer sur `pr-<numéro>`.
  - [ ] Si l'`AssumeRoleWithWebIdentity` est refusé : comparer le `sub` attendu (`infra/terraform/iam.tf`,
        `local.circleci_sub`) avec le jeton V3 (`checkout-source` = `github.com/jbgust/meteor` ? `config-ref` ?).
  - [ ] Vérifier : `/`, une route (`/motorDesign`), un rechargement de page, les fichiers de `/assets/`, un autre
        hôte (`www.rocketry…` → 404), l'en-tête `X-Robots-Tag: noindex`.
  - [ ] Vérifier quel chemin d'invalidation agit (`/pr-<n>/*` ou `/*`) et corriger le job si besoin.
- [ ] Fermer la PR de test : la GitHub Action doit supprimer `pr-<numéro>/` (l'adresse renvoie alors 403).
- [ ] Push sur `master` : préproduction.
- [ ] Tag `v*` : production. (Bloqué dans dev-factory-ia : à faire soi-même.)

## 6. Bascule et nettoyage

- [ ] Exporter les données des utilisateurs avant d'arrêter le back-end : endpoint `GET /export` sur `master`, selon
      `contrat/CONTRAT-EXPORT.md`.
- [ ] Rediriger `meteor.open-sky.fr` (ancienne adresse) vers `rocketry.open-sky.fr`, ou prévenir les utilisateurs.
- [ ] Retirer le dossier `ansible/` et l'ancien site sur open-sky.fr.
- [ ] Autres points de `SERVERLESS.md` (« Ce qui reste à faire ») : dossier `back-end/`, message « Server busy »,
      skill `run-all-tests`.
