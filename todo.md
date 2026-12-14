# TODO — branche `backend-lambda` (CloudFront + Lambda + Terraform)

Dernière mise à jour : 2026-12-14.

## Contexte

Migration de METEOR vers une architecture serverless :
- front-end Vue servi par CloudFront depuis un bucket S3 privé ;
- API Java (JSRM, sans Spring) dans une Lambda Java 25 arm64 avec SnapStart, derrière `/api/*` sur la même distribution
  (URL de fonction en `AWS_IAM`, accès par OAC) ;
- ni base de données, ni comptes, ni conversion d'unités (métrique uniquement) : les moteurs, propergols et fusées
  sont dans le localStorage du navigateur ;
- déploiement par Terraform (`infra/terraform/`), lancé par CircleCI : master → test, tag `v*` → prod.

## Fait et vérifié

- [x] Backend réécrit sans Spring : 131 tests JUnit verts.
- [x] Front-end : lint OK, 255 tests Vitest verts, build OK.
- [x] E2E Cypress en local (serveur local + proxy Vite) : 73/73.
- [x] Comparaison des performances moteur avec master : 91 requêtes (7 grains × 9 propergols natifs, propergols
      personnalisés KNDX/KNSU, config avancée, repli safe-KN), **0 écart sur 350 418 valeurs**, mêmes statuts HTTP.
      Les 38 assertions des anciens tests non reprises concernent uniquement l'impérial et les fonctions supprimées.
- [x] Config CircleCI réécrite et validée par l'API CircleCI.
- [x] Skills `start-app`, `stop-app` et `run-all-tests`, READMEs, `CLAUDE.md` et `infra/README.md` mis à jour.

## Reste à faire

### Avant le premier déploiement (côté utilisateur)
- [ ] Créer le bucket des états Terraform (voir `infra/README.md`) et remplacer `CHANGE-ME-meteor-terraform-state`
      dans `infra/terraform/env/test.s3.tfbackend` et `env/prod.s3.tfbackend`.
- [ ] Créer le contexte CircleCI `meteor-aws` (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`), avec un
      utilisateur ou un rôle IAM limité au projet (idéalement par OIDC).
- [ ] Créer la variable CircleCI `PROD_SITE_URL`, utilisée par la vérification planifiée de la prod.
- [ ] Si le quota de concurrence Lambda du compte est de 10 (cas des comptes récents) : mettre
      `lambda_reserved_concurrency = -1` ou demander une hausse du quota.
- [ ] Optionnel : `budget_alert_email` dans les tfvars, domaine personnalisé (certificat ACM en us-east-1,
      `domain_names`, `acm_certificate_arn`), `enable_waf` en prod.

### Vérifications pas encore faites
- [ ] `terraform fmt -check` / `terraform validate` : jamais lancés en local, car le téléchargement de Terraform a
      été refusé. Le job CI `terraform-validate` le fera au premier pipeline.
- [ ] Premier `terraform apply` réel sur l'environnement test, puis Cypress sur l'URL CloudFront. Points à
      surveiller :
      - signature OAC des POST : le header `x-amz-content-sha256` est envoyé par le front ;
      - SnapStart et démarrage à froid ;
      - temps de calcul avec 1769 Mo.
- [ ] Relancer `mvn verify` après le dernier changement du `pom.xml` (nom du jar shade : `outputFile`) : la CI
      s'en chargera.

### Git
- [ ] Rien n'est commité : commiter sur `backend-lambda` quand l'utilisateur le demande (préfixe `Claude: `,
      `git commit` simple, sans `git -c`).
- [ ] Ne pas pousser et ne créer aucun tag (blocage des tags en cours).

### Plus tard / à discuter
- [ ] Mettre à jour la documentation du wiki (`/fr/claude/meteor`), seulement sur demande.
- [ ] Prévoir la migration des données des utilisateurs existants : les moteurs, propergols et fusées enregistrés
      en base ne sont plus accessibles. Pistes : export depuis l'ancienne prod, ou import d'un fichier JSON dans le
      navigateur.
- [ ] Décommissionner l'ancienne infrastructure (serveur open-sky, MySQL, Ansible) après la bascule en prod.
