# METEOR sans back-end : où en est la branche `serverless`

Objectif : une version de METEOR sans back-end ni connexion, servie en fichiers statiques (par exemple par
CloudFront). Les données sont enregistrées dans le navigateur et les calculs tournent en JavaScript.

## Ce qui est fait

### Calculs dans le navigateur

- JSRM, la bibliothèque Java de calcul moteur, est portée en JavaScript dans
  `front-end/src/modules/jsrm/`. Tous les grains sont portés : creux, rod and tube, étoile, finocyl, C-slot,
  moon burner et end burner.
- La géométrie des grains à forme utilise clipper2-js. Leurs résultats sont très proches de Java, sans être
  identiques au bit près.
- Ce que faisait encore le serveur est porté dans `front-end/src/modules/computation/` :
  - le calcul moteur (`/compute`), avec les limites de calcul, la relance avec correction des Kn faibles
    (safeKN) et la réduction de la courbe ;
  - l'export RASP (`/export/rasp`) ;
  - le calcul fusée (`/rocket/compute`) : stabilité, vol et alertes.
- Les réponses et les messages d'erreur sont ceux du back-end.
- Les calculs tournent dans un Web Worker, pour que la page ne se fige pas pendant les grains à forme :
  - étoile : 3 à 4 s ;
  - finocyl : 5 s ;
  - C-slot : 3 s ;
  - moon burner : 2 s.
- Les propergols personnalisés fonctionnent.

### Stockage dans le navigateur

- Les moteurs, propergols et fusées sont enregistrés dans le navigateur (IndexedDB). Ils sont propres à chaque
  navigateur.
- Un adaptateur Axios (`front-end/src/modules/storage/localApi.mjs`) répond à la place du serveur, avec les
  mêmes réponses. Les écrans n'ont pas changé.
- Toute autre adresse renvoie une erreur 404 : aucun appel ne part vers un serveur. Les polices (Inter, Space
  Grotesk) sont servies avec l'application.

### Page Sauvegarde (`/backup`)

- **Compteurs :** nombre de moteurs, propergols et fusées enregistrés.
- **Tout effacer :** supprime toutes les données du navigateur, après confirmation.
- **Exporter :** télécharge `meteor-sauvegarde-AAAA-MM-JJ.json`, au format `meteor-export` version 1.
- **Format :** décrit par le contrat d'interface [`contrat/CONTRAT-EXPORT.md`](contrat/CONTRAT-EXPORT.md), avec son
  schéma JSON et un fichier de référence. Le serveur (branche `master`) doit produire ce format, pour que chaque
  utilisateur récupère ses données avant l'arrêt du back-end.
- **Importer :**
  - il vérifie tout le fichier avant d'enregistrer quoi que ce soit : un seul élément invalide et rien n'est
    importé ;
  - un élément de même identifiant est remplacé ;
  - un nouvel élément dont le nom est déjà pris est renommé, par exemple « Meteor V3 (2) » ;
  - il signale un moteur dont le propergol personnalisé est introuvable ;
  - il accepte les anciens fichiers contenant un seul moteur (formats v1, v2 et v3) ;
  - il convertit en métrique les données en unités impériales.
- **Fichiers d'exemple** à importer, dans `export/` :
  - `meteor-v3.json` : le moteur Meteor V3 ;
  - `horizon.json` : la fusée Horizon et son moteur ;
  - `moteur-propergol-personnalise.json` : un moteur à propergol personnalisé ;
  - `moteur-finocyl.json` : un moteur finocyl.

### Simplifications

- **Connexion :** les pages de connexion, d'inscription, de mot de passe oublié et de validation sont
  supprimées, ainsi que le jeton et la fenêtre « session expirée ».
- **Accès :** la conception fusée n'est plus réservée aux bêta-testeurs.
- **Unités :** tout est en métrique. Le choix métrique/impérial est retiré de la conception moteur et de
  l'éditeur de propergol.
- Rien n'a été repris de Stripe ni des dons.

### Nettoyage

- **Configuration :** plus de `VITE_METEOR_BACKEND_BASE_URL` ni de fichiers `.env`. La CSP n'autorise que
  l'origine de l'application.
- **Traductions :** celles de la connexion, de la session et des unités impériales sont supprimées dans les
  4 langues, ainsi que le lien d'inscription de l'accueil. Les textes qui parlaient du compte parlent du
  navigateur et de la page Sauvegarde.
- **Polices :** paquets `@fontsource` au lieu de Google Fonts.
- **Node :** `engines` de `front-end/package.json` demande Node 22.12 ou plus.

### Tests e2e Cypress

- Ils n'ont besoin que de l'application : plus de connexion, d'URL du back-end ni d'identifiants.
- `cy.mockApi` remplace `cy.intercept` dans les tests mock. L'application n'appelle aucun serveur : sous Cypress
  uniquement, l'adaptateur local consulte les réponses simulées (`window.__meteorApiMocks`).
- Tests retirés : connexion, unités impériales, unité par défaut, serveur occupé.
- Valeurs attendues alignées sur le calcul du navigateur :
  - écarts au centième avec Java, par exemple sur la poussée max du finocyl et de l'end burner ;
  - export RASP à 1 point sur 3, comme en production, au lieu de 1 sur 4 sur l'ancienne CI.
- À lancer sur le build (`npm run build` puis `npm run preview`) : le serveur de dev compile chaque page à sa
  première visite, ce qui peut dépasser les délais de Cypress.

### Pipeline CircleCI

- Front seul : lint, Vitest, build, puis Cypress sur le build servi dans le job (`serve`), avant tout
  déploiement. Les jobs back-end et le démarrage ou l'arrêt de l'environnement de CI sont retirés.
- master déploie l'environnement de CI si Cypress passe ; les autres branches après validation (`hold-deploy-ci`).
- Un tag `v*` teste le build de production avec Cypress, puis le déploie. Le déploiement reste celui d'avant
  (Ansible sur open-sky.fr).
- Le service du build par `npx serve` dans le conteneur Cypress n'a pas pu être essayé en local : le premier
  passage se fera sur CircleCI.

### Présentation de la migration

- Dans `presentation/`, une présentation de 11 diapositives sur le thème d'un lancement de fusée, de T-10 à T-00 :
  - `presentation-serverless.html` : un seul fichier qui s'ouvre sans rien d'autre. Flèches ou clic pour
    naviguer, P pour passer en défilement, Échap pour quitter, `?scroll` dans l'adresse pour l'ouvrir en
    défilement ;
  - `presentation-serverless.pdf` : la même, en PDF ;
  - `build.mjs` : le script qui génère le HTML. Pour le régénérer, dans `presentation/` :
    `npm install react react-dom react-icons @fontsource/inter @fontsource/space-grotesk @fontsource/jetbrains-mono`
    puis `node build.mjs`. Les polices et les icônes sont intégrées au HTML.

## Vérifications

- **Lint et build :** ils passent.
- **Cypress :** les 73 tests passent sur le build, en local.
- **Vitest :** les tests passent. Ceux du calcul reprennent les valeurs attendues par les tests du back-end :
  - le grain creux donne les mêmes performances (L1672, 3603,07 Ns…) ;
  - le fichier RASP est identique à celui du serveur ;
  - la fusée de test du back-end a la même stabilité et le même vol.
- **Chromium, sans serveur :**
  - la conception moteur s'ouvre sans connexion ;
  - les moteurs de `export/` se calculent : Meteor V3 en F54, Meteor V3 KNDX en F79 et Finocyl K en K969 ;
  - la fusée Horizon s'ouvre et se calcule : apogée 282 m, marge de stabilité 2,46 ;
  - aucune erreur JavaScript.

## Déploiement S3 + CloudFront : informations à fournir (Terraform, Cloudflare, CI)

Cible : le build (`front-end/dist/`) dans un bucket S3 **privé**, servi par **CloudFront** (OAC, HTTPS, certificat
ACM en **us-east-1**). **Cloudflare ne gère que le DNS** : un CNAME en « DNS only » (nuage gris) vers la
distribution, et les CNAME de validation du certificat ACM. Pas de proxy, pas de R2, pas de Pages.

L'infrastructure est décrite en Terraform (`infra/terraform/`, providers `aws` et `cloudflare`) et appliquée **en
local** par l'utilisateur ou par Claude. CircleCI ne fait que déposer les fichiers (`aws s3 sync`) et invalider le
cache CloudFront : il n'a besoin d'aucun jeton Cloudflare.

### Ce qu'il faut à Claude

| Information | Secret ? | Où la mettre |
|---|---|---|
| Compte AWS (id) et région du bucket | non | `infra/terraform/env/<env>.tfvars` (commité) |
| Domaine et sous-domaines (`ci-meteor.<domaine>`, `meteor.<domaine>`) | non | `env/<env>.tfvars` |
| Noms des buckets du site (test, prod) | non | `env/<env>.tfvars` |
| Bucket de l'état Terraform (versionné, privé) | non | `env/<env>.s3.tfbackend` (commité) |
| Identifiant de la zone Cloudflare | non | `env/<env>.tfvars` |
| Identifiants de l'organisation et du projet CircleCI (pour l'OIDC) | non | `env/<env>.tfvars` |
| Accès AWS pour Terraform (profil SSO ou clés d'un utilisateur dédié) | **oui** | `~/.aws/` de la machine, et `AWS_PROFILE` dans `infra/.env.local` |
| Jeton d'API Cloudflare (droit « Zone > DNS > Edit » sur cette zone seulement) | **oui** | `CLOUDFLARE_API_TOKEN` dans `infra/.env.local` |
| État Terraform (`*.tfstate`, peut contenir des valeurs sensibles) | **oui** | bucket d'état S3 uniquement |

`infra/.env.local` n'est pas suivi par git (voir `.gitignore`). Il ressemble à :

```sh
export AWS_PROFILE=meteor
export CLOUDFLARE_API_TOKEN=...   # à remplir sur la machine, jamais dans le chat
```

Claude le charge avec `set -a; . infra/.env.local; set +a` avant `terraform plan` ou `apply`. Il ne l'affiche
jamais (pas de `cat`, `echo $CLOUDFLARE_API_TOKEN`, `env`, ni `terraform output` d'une valeur sensible).

### CircleCI

- Accès AWS par **OIDC** : un rôle IAM que seul ce projet peut assumer (`sts:AssumeRoleWithWebIdentity`, `aud` =
  id de l'organisation, `sub` limité au projet, et aux tags `v*` pour la production). Aucune clé AWS dans CircleCI.
- Deux contextes, `meteor-test` et `meteor-prod`, avec des valeurs non secrètes, données par `terraform output` :
  `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL`.
- Les anciennes variables du projet (compte de test, SSH vers open-sky.fr) ne servent plus. Elles seront à
  supprimer quand le déploiement Ansible sera retiré.

### Ne rien publier sur GitHub

- Ne jamais commiter : `infra/.env.local`, `*.local.tfvars`, `*.tfstate*`, `*.tfplan`, `.terraform/`,
  `crash.log` (tous dans `.gitignore`).
- Ne jamais écrire une valeur secrète dans un fichier suivi, un message de commit, une PR, une issue, le wiki ou une
  sortie de CI.
- Avant chaque commit touchant `infra/` ou `.circleci/` : relire `git diff --cached` et lancer
  `git grep -nIE "AKIA|BEGIN .*PRIVATE KEY|CLOUDFLARE_API_TOKEN=."`. Rien ne doit sortir.
- Un secret publié par erreur se **révoque** (jeton Cloudflare, clé AWS), on ne se contente pas de le retirer : il
  reste dans l'historique git.
- `front-end/cypress.env.json` (identifiants de l'ancien compte de test) est retiré du dépôt et ignoré. Ces
  identifiants sont dans l'historique : les changer s'ils servent encore.

## Ce qui reste à faire

- **Déploiement statique :** le front est encore déployé par Ansible sur open-sky.fr. Le déployer sur S3 avec
  CloudFront, selon la section précédente : il faudra le Terraform et les informations listées.
- **Dossier `back-end/` :** il n'est plus ni testé ni déployé. On peut le supprimer de la branche.
- **Premier passage CircleCI :** vérifier le job Cypress au premier push de la branche.
- **Serveur occupé :** le message « Server busy » (erreur 503) ne peut plus arriver, son affichage et ses
  traductions peuvent être retirés.
- **Skill `run-all-tests` :** il lance encore les tests du back-end et Cypress contre le back-end.

## Limites connues

- Les données restent dans le navigateur : il faut exporter une sauvegarde pour les garder ou les changer de
  navigateur.
- Les moteurs enregistrés sur l'ancien serveur ne sont pas repris automatiquement. Il faut les exporter puis les
  importer.
- La recherche des moteurs du commerce (conception fusée) interroge thrustcurve.org : c'est la seule fonction qui
  a besoin du réseau (autorisée dans la CSP). Sans connexion, elle affiche une erreur ; l'import d'un fichier `.eng`
  reste possible.
