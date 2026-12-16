# Reste à faire : déploiement S3 + CloudFront de METEOR sans serveur

L'infrastructure est en place et l'environnement `pr` est testé (16 décembre 2026). Procédure d'installation :
`docs/installation.md`. Détails : `infra/README.md`, section « Déploiement S3 + CloudFront » de `SERVERLESS.md`.

**Ne pas fusionner `serverless` dans `master` avant l'export des données (étape 6)** : la fusion retire le déploiement
du back-end.

| Environnement | Déclencheur | Adresse |
|---|---|---|
| prod | tag `v*` | https://rocketry.open-sky.fr |
| preprod | push sur `master` | https://preprod.rocketry.open-sky.fr |
| pr | push sur une branche avec PR (sauf `dependabot/*`) | https://pr-<numéro>.rocketry.open-sky.fr |

## 0. Récupérer le travail

- [x] Récupérer la branche `serverless` dans l'IDE.
- [x] Remettre la GitHub Action à sa place (le jeton de dev-factory-ia n'a pas le droit `workflow`) :
      `mkdir -p .github/workflows && git mv infra/github/cleanup-pr-environment.yml .github/workflows/`, commiter et
      pousser avec ses propres identifiants.

## 1. Préparer (valeurs non secrètes, à commiter)

- [ ] Créer le bucket des états Terraform (versionné, privé) : commandes dans `infra/README.md`, étape 1.
- [x] Remplacer les `CHANGE-ME` :
  - [x] nom du bucket des états : `infra/terraform/shared/shared.s3.tfbackend`, `infra/terraform/env/*.s3.tfbackend` ;
  - [x] identifiant de la zone Cloudflare `open-sky.fr` : `infra/terraform/env/common.tfvars` ;
  - [x] identifiant de l'organisation CircleCI (Organization Settings > Overview) : `env/common.tfvars` et
        `shared/shared.tfvars`.
- [x] Vérifier `circleci_project_id` dans `env/common.tfvars` (`5a3dad23-…`, Project Settings > Overview).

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
- [x] `preprod`.
- [x] `prod` (après le transfert du CNAME).
- [x] Vérifier que les certificats sont validés (quelques minutes) et que les CNAME sont en « DNS only » (gris).
- [x] Noter les sorties (`terraform output`) de chaque environnement.

## 4. Configurer CircleCI et GitHub

- [x] Contextes CircleCI `meteor-prod`, `meteor-preprod`, `meteor-pr` : `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`,
      `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL` (sorties Terraform de l'environnement).
- [ ] Facultatif : restreindre le contexte `meteor-prod` aux tags `v*` (restriction par expression). Le rôle IAM le
      fait déjà par le jeton OIDC.
- [x] Variables du dépôt GitHub (Actions > *Variables*, pas des secrets) : `AWS_CLEANUP_ROLE_ARN`
      (`github_cleanup_role_arn` de `pr`), `AWS_REGION`, `PR_S3_BUCKET` (`s3_bucket` de `pr`).
- [ ] CircleCI : vérifier que « Only build pull requests » est désactivé et que `CIRCLE_PULL_REQUEST` est bien fourni
      (selon l'intégration GitHub du projet : OAuth ou GitHub App).
- [ ] **Après la fusion dans `master`** (ses tests Cypress et son déploiement s'en servent encore) : supprimer du projet
      CircleCI `USER_METEOR_PASSWORD` et la clé SSH vers open-sky.fr, puis le compte `ci@open-sky.fr`.

## 5. Premiers déploiements

- [x] Ouvrir une PR de test depuis une branche, pousser : `front-deploy-pr` doit déployer sur `pr-<numéro>`.
  - [x] Si l'`AssumeRoleWithWebIdentity` est refusé : comparer le `sub` attendu (`infra/terraform/iam.tf`,
        `local.circleci_sub`) avec le jeton V3 (`checkout-source` = `github.com/jbgust/meteor` ? `config-ref` ?).
  - [x] Vérifier : `/`, une route (`/motorDesign`), un rechargement de page, les fichiers de `/assets/`, un autre
        hôte (`www.rocketry…` → 404), l'en-tête `X-Robots-Tag: noindex`.
  - [ ] Vérifier quel chemin d'invalidation agit (`/pr-<n>/*` ou `/*`) et corriger le job si besoin.
- [x] Fermer la PR de test : la GitHub Action doit supprimer `pr-<numéro>/` (l'adresse renvoie alors 403).
- [ ] Push sur `master` : préproduction.
- [ ] Tag `v*` : production. (Bloqué dans dev-factory-ia : à faire soi-même.)

## 6. Bascule et nettoyage

- [ ] **Avant la fusion dans `master`** : développer `GET /export` sur une branche partie de `master`, selon
      `contrat/CONTRAT-EXPORT.md` (il n'existe pas encore), le déployer, et laisser aux utilisateurs le temps d'exporter
      leurs données.
- [ ] Rediriger `meteor.open-sky.fr` (ancienne adresse) vers `rocketry.open-sky.fr`, ou prévenir les utilisateurs.
- [ ] Retirer le dossier `ansible/` et l'ancien site sur open-sky.fr.
- [ ] Autres points de `SERVERLESS.md` (« Ce qui reste à faire ») : `back-end/`, `docker/`, MySQL de
      `docker-claude-code/`, tâches back-end de `.vscode/`.
- [x] Importer `docs/installation.md` dans Wiki.js (`/fr/claude/meteor/serverless/installation`).
