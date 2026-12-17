# Reste à faire : déploiement S3 + CloudFront de METEOR sans serveur

L'infrastructure est en place et l'environnement `pr` est testé (16 décembre 2026). Procédure d'installation :
`docs/installation.md`. Détails : `infra/README.md`, section « Déploiement S3 + CloudFront » de `SERVERLESS.md`.

**Les deux applications vivent en parallèle** : l'application avec serveur sur `master` (tags `vX.Y.Z`,
meteor.open-sky.fr), celle-ci sur `main` (tags `X.Y.Z`, rocketry.open-sky.fr). Ne pas fusionner l'une dans l'autre.
Étape en cours : **7. Passage à `main` et aux tags `X.Y.Z`**.

| Environnement | Déclencheur | Adresse |
|---|---|---|
| prod | tag `X.Y.Z` (sans « v ») | https://rocketry.open-sky.fr |
| preprod | push sur `main` | https://preprod.rocketry.open-sky.fr |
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
- [ ] Facultatif : restreindre le contexte `meteor-prod` aux tags `X.Y.Z` (restriction par expression). Le rôle IAM le
      fait déjà par le jeton OIDC.
- [x] Variables du dépôt GitHub (Actions > *Variables*, pas des secrets) : `AWS_CLEANUP_ROLE_ARN`
      (`github_cleanup_role_arn` de `pr`), `AWS_REGION`, `PR_S3_BUCKET` (`s3_bucket` de `pr`).
- [ ] CircleCI : vérifier que « Only build pull requests » est désactivé et que `CIRCLE_PULL_REQUEST` est bien fourni
      (selon l'intégration GitHub du projet : OAuth ou GitHub App).
- [ ] **Garder** `USER_METEOR_PASSWORD`, la clé SSH vers open-sky.fr et le compte `ci@open-sky.fr` : la pipeline de
      `master` s'en sert. À supprimer seulement si l'application avec serveur s'arrête.

## 5. Premiers déploiements

- [x] Ouvrir une PR de test depuis une branche, pousser : `front-deploy-pr` doit déployer sur `pr-<numéro>`.
  - [x] Si l'`AssumeRoleWithWebIdentity` est refusé : comparer le `sub` attendu (`infra/terraform/iam.tf`,
        `local.circleci_sub`) avec le jeton V3 (`checkout-source` = `github.com/jbgust/meteor` ? `config-ref` ?).
  - [x] Vérifier : `/`, une route (`/motorDesign`), un rechargement de page, les fichiers de `/assets/`, un autre
        hôte (`www.rocketry…` → 404), l'en-tête `X-Robots-Tag: noindex`.
  - [ ] Vérifier quel chemin d'invalidation agit (`/pr-<n>/*` ou `/*`) et corriger le job si besoin.
- [x] Fermer la PR de test : la GitHub Action doit supprimer `pr-<numéro>/` (l'adresse renvoie alors 403).
- [ ] Push sur `main` : préproduction (après l'étape 7).
- [ ] Tag `X.Y.Z` : production (après l'étape 7). Bloqué dans dev-factory-ia : à faire soi-même.

## 6. Cohabitation et nettoyage

- [x] Développer `GET /export` sur `master`, selon `contrat/CONTRAT-EXPORT.md` (commit `53a2f81`) : bouton
      « Exporter mes données » et bandeau d'alerte de migration, affiché quand `VITE_METEOR_SERVERLESS_URL` est défini
      (`.env` et `.env.ci` : préproduction).
  - [ ] Déployer en production (tag `vX.Y.Z` sur `master`, à faire soi-même), en ajoutant
        `VITE_METEOR_SERVERLESS_URL=https://rocketry.open-sky.fr` à `front-end/.env.production` quand la version sans
        serveur est en production.
  - [ ] Fichier de référence du contrat : les moteurs n'y sont pas triés par nom (« Finocyl K » après
        « Meteor V3 KNDX »), alors que le contrat demande un tri par nom. À trier sur les deux branches.
- [ ] Sur `main` : retirer `ansible/`, `back-end/`, `docker/`, MySQL de `docker-claude-code/`, tâches back-end de
      `.vscode/` (ils restent sur `master`).
- [ ] Seulement si l'application avec serveur s'arrête un jour : rediriger `meteor.open-sky.fr` vers
      `rocketry.open-sky.fr` et arrêter l'ancien site.
- [x] Importer `docs/installation.md` dans Wiki.js (`/fr/claude/meteor/serverless/installation`).

## 7. Passage à `main` et aux tags `X.Y.Z`

Fait dans le dépôt (branche `serverless`) : filtres CircleCI (`main`, tags `^\d+\.\d+\.\d+$`, `front-deploy-pr`
ignore `main` et `master`), suppression de `cypress-check-prod`, rôles IAM dans `infra/terraform/main.tf` et `iam.tf`.

**Terraform, sur son poste** (depuis `infra/terraform`, après `set -a; . ../.env.local; set +a`) : seules les politiques
de confiance des rôles CircleCI changent, rien n'est recréé.

- [ ] `preprod` : la référence autorisée passe de `refs/heads/master` à `refs/heads/main`.
      ```sh
      terraform init -reconfigure -backend-config=env/preprod.s3.tfbackend
      terraform plan -var-file=env/common.tfvars -var-file=env/preprod.tfvars -out=preprod.tfplan
      terraform apply preprod.tfplan
      ```
      Le plan doit annoncer `1 to change` (`aws_iam_role.circleci_deploy`, `assume_role_policy`), `0 to add`,
      `0 to destroy`.
- [ ] `prod` : `refs/tags/v*` devient `refs/tags/*`, avec une condition `StringNotLike` qui refuse `refs/tags/v*`.
      ```sh
      terraform init -reconfigure -backend-config=env/prod.s3.tfbackend
      terraform plan -var-file=env/common.tfvars -var-file=env/prod.tfvars -out=prod.tfplan
      terraform apply prod.tfplan
      ```
      Même résultat attendu : `1 to change`, `0 to add`, `0 to destroy`.
- [ ] `pr` et `shared` : rien à appliquer. Un `plan` de `pr` doit répondre `No changes`.

**Ensuite :**

- [ ] Créer la branche `main` depuis `serverless` et la pousser (`git push origin serverless:main`). **Après**
      l'`apply` de `preprod`, sinon `front-deploy-preprod` est refusé par AWS.
- [ ] Vérifier que le pipeline de `main` déploie sur https://preprod.rocketry.open-sky.fr.
- [ ] Choisir la branche de travail : branche par défaut GitHub (`master` aujourd'hui, ciblée par Dependabot), règle
      de dev-factory-ia (« on travaille sur la branche par défaut »), et ce que devient `serverless` une fois `main` créée.
- [ ] Vérifier que la règle de tags GitHub (blocage des tags de dev-factory-ia) couvre aussi les tags `X.Y.Z`, pas
      seulement `v*`.
- [ ] Premier tag `X.Y.Z` sur `main` (à faire soi-même) : production.

**Surveillance de la production (UptimeRobot, hors du dépôt)** : remplace `cypress-check-prod`, supprimé.

- [ ] Créer un moniteur HTTP(S) sur https://rocketry.open-sky.fr (intervalle 5 minutes, alerte par e-mail).
- [ ] Facultatif : un second sur https://rocketry.open-sky.fr/motorDesign (route servie par la fonction CloudFront).
- [ ] Activer l'alerte d'expiration du certificat SSL (prévient si ACM ne le renouvelle plus, par exemple si le CNAME
      de validation a disparu chez Cloudflare).
