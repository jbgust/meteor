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
- **Stockage persistant :** au premier enregistrement de chaque visite, l'application demande au navigateur de ne
  pas effacer les données (`navigator.storage.persist()`). Sans cela, il peut les effacer quand le disque se
  remplit, et Safari les efface après 7 jours sans visite. Chrome accorde ou refuse seul ; Firefox peut le demander
  à l'utilisateur.
- **Rappel d'export** (`front-end/src/modules/storage/backupReminder.mjs`) : chaque enregistrement ou suppression
  note la date de la première modification non exportée (`localStorage`). Au bout de 7 jours, un bandeau propose
  d'exporter (téléchargement direct) ou de repousser le rappel de 7 jours. Un export ou « Tout effacer » le retire ;
  un import compte comme une modification.

### Page Sauvegarde (`/backup`)

- **Compteurs :** nombre de moteurs, propergols et fusées enregistrés.
- **État du stockage :** indique si le navigateur s'est engagé à garder les données, sinon conseille de les exporter.
- **Dernier export :** date du dernier export depuis ce navigateur.
- **Tout effacer :** supprime toutes les données du navigateur, après confirmation.
- **Exporter :** télécharge `meteor-sauvegarde-AAAA-MM-JJ.json`, au format `meteor-export` version 1.
- **Format :** décrit par le contrat d'interface [`contrat/CONTRAT-EXPORT.md`](contrat/CONTRAT-EXPORT.md), avec son
  schéma JSON et un fichier de référence. Le serveur (branche `master`) doit produire ce format, pour que chaque
  utilisateur puisse passer ses données de l'application avec serveur à celle-ci.
- **Importer :**
  - il vérifie tout le fichier avant d'enregistrer quoi que ce soit : un seul élément invalide et rien n'est
    importé ;
  - un élément de même identifiant est remplacé ;
  - un nouvel élément dont le nom est déjà pris est renommé, par exemple « Meteor V3 (2) » ;
  - il signale un moteur dont le propergol personnalisé est introuvable ;
  - il accepte les anciens fichiers contenant un seul moteur au format v3 (les formats v1 et v2 ne sont plus lus) ;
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
  l'origine de l'application, thrustcurve.org et, dans le build de production seulement, Cloudflare Web Analytics
  (statistiques gratuites et sans cookie, jeton du site dans `vite.config.js`).
- **Traductions :** celles de la connexion, de la session et des unités impériales sont supprimées dans les
  4 langues, ainsi que le lien d'inscription de l'accueil. Les textes qui parlaient du compte parlent du
  navigateur et de la page Sauvegarde. Les règles de validation du mot de passe et de l'e-mail sont retirées aussi.
- **Serveur occupé :** le message (erreur 503) et ses traductions sont retirés.
- **Skills Claude :** `run-all-tests`, `start-app` et `stop-app` ne lancent plus le back-end.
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
- Déploiement sur S3 + CloudFront (job `front-deploy`, voir « Déploiement S3 + CloudFront ») si Cypress passe :
  `main` sur la préproduction, une branche avec PR sur `pr-<numéro>`, un tag `X.Y.Z` (sans « v ») en production après
  Cypress sur le build de production. Le déploiement Ansible sur open-sky.fr et la validation `hold-deploy-ci` sont
  retirés.
- Pas de vérification planifiée de la production : le site est statique et chaque version est testée avant son
  déploiement. La disponibilité est surveillée par Checkly (hors du dépôt, voir « Surveillance de la
  production (Checkly) »).

### Deux applications en parallèle

- L'application avec serveur continue sur `master` (tags `vX.Y.Z`, `meteor.open-sky.fr`), celle-ci sur `main` (tags
  `X.Y.Z`, `rocketry.open-sky.fr`). Pas de fusion de l'une dans l'autre.
- CircleCI lit la configuration du commit construit : une branche ou un tag de `master` suit la pipeline Ansible, une
  branche ou un tag de `main` celle-ci. Un tag `X.Y.Z` sur `master` ou `vX.Y.Z` sur `main` ne déclenche aucun
  déploiement, et le rôle IAM de production refuse les tags `v*`.

### Présentation de la migration

- Dans `presentation/`, une présentation de 12 diapositives sur le thème d'un lancement de fusée, de T-11 à T-00.
  La diapositive « Bilan carburant » donne le coût en tokens mesuré au 15 décembre 2026 (journaux locaux de Claude
  Code, au tarif API d'Opus 5.5) et l'estime face à un développeur :
  - `presentation-serverless.html` : un seul fichier qui s'ouvre sans rien d'autre. Flèches ou clic pour
    naviguer, P pour passer en défilement, Échap pour quitter, `?scroll` dans l'adresse pour l'ouvrir en
    défilement ;
  - `presentation-serverless.pdf` : la même, en PDF ;
  - `build.mjs` : le script qui génère le HTML. Pour le régénérer, dans `presentation/` :
    `npm install react react-dom react-icons @fontsource/inter @fontsource/space-grotesk @fontsource/jetbrains-mono`
    puis `node build.mjs`. Les polices et les icônes sont intégrées au HTML.

## Vérifications

- **Lint et build :** ils passent.
- **Cypress :** les 83 tests (24 specs) passent sur le build, en local, dont la page Sauvegarde (import, rechargement, export, suppression, ré-import).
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

Cible : le build (`front-end/dist/`) dans des buckets S3 **privés**, servis par **CloudFront** (OAC, HTTPS,
certificats ACM en **us-east-1**, gratuits). **Cloudflare ne gère que le DNS**, dans la zone `open-sky.fr` : des CNAME
en « DNS only » (nuage gris) vers les distributions, et les CNAME de validation des certificats ACM. Pas de proxy,
pas de R2, pas de Pages.

**L'infrastructure est en place** depuis le 16 décembre 2026 : Terraform appliqué pour `shared`, `prod`, `preprod` et
`pr`, déploiement et nettoyage d'une PR testés. `preprod` et `prod` n'ont pas encore reçu de fichiers : ils attendent
la branche `main` et le premier tag `X.Y.Z`. Installation : `docs/installation.md` ; référence : `infra/README.md` ; reste à faire :
`todo.md`. Jobs : `front-deploy` dans `.circleci/config.yml` ; nettoyage :
`.github/workflows/cleanup-pr-environment.yml`.
L'infrastructure est décrite en Terraform (`infra/terraform/`, providers `aws` et `cloudflare`) et appliquée **en
local** par l'utilisateur ou par Claude, une fois pour toutes : aucun Terraform par PR. CircleCI ne fait que déposer
les fichiers (`aws s3 sync`) et invalider le cache CloudFront : il n'a besoin d'aucun jeton Cloudflare.

### Environnements

| Déclencheur | Adresse | Distribution CloudFront | Certificat ACM | DNS (zone `open-sky.fr`) |
|---|---|---|---|---|
| Tag `X.Y.Z` (production) | `rocketry.open-sky.fr` | dédiée, bucket dédié | `rocketry.open-sky.fr` | CNAME `rocketry` |
| Push sur `main` (préproduction) | `preprod.rocketry.open-sky.fr` | dédiée, bucket dédié | `preprod.rocketry.open-sky.fr` | CNAME `preprod.rocketry` |
| Push sur une branche avec PR | `pr-<numéro>.rocketry.open-sky.fr` | **une seule pour toutes les PR** | `*.rocketry.open-sky.fr` | CNAME `*.rocketry`, créé une fois |

- **Numéro de PR :** la fin de `CIRCLE_PULL_REQUEST`, par exemple `pr-1635`. Le nom de branche n'est pas utilisé : il
  contient souvent des caractères invalides dans un nom d'hôte (`_`, `/`, `.`, majuscules) ou dépasse 63 caractères.
- **Pas d'environnement sans PR :** le job le signale et s'arrête en succès (`circleci-agent step halt`).
  `CIRCLE_PULL_REQUEST` est vide au premier push d'une branche, avant l'ouverture de la PR : ouvrir la PR ne relance
  pas le pipeline, il faut un nouveau push ou relancer le pipeline.
- **Pas d'environnement pour les PR Dependabot** (branches `dependabot/*`).
- Le certificat `*.rocketry.open-sky.fr` couvre un seul niveau : `preprod.rocketry` et les PR, pas
  `rocketry.open-sky.fr`.

```sh
case "$CIRCLE_BRANCH" in
  main) HOST=preprod.rocketry.open-sky.fr ;;
  dependabot/*) echo "PR Dependabot : pas d'environnement."; circleci-agent step halt; exit 0 ;;
  *) [ -z "$CIRCLE_PULL_REQUEST" ] && { echo "Pas de PR ouverte : pas d'environnement."; circleci-agent step halt; exit 0; }
     HOST="pr-${CIRCLE_PULL_REQUEST##*/}.rocketry.open-sky.fr" ;;
esac
```

### Environnements de PR : une seule distribution

- Un bucket commun, un dossier par PR : `pr-<numéro>/`.
- Une distribution CloudFront avec l'alias `*.rocketry.open-sky.fr` et le certificat wildcard.
- Une **CloudFront Function** (viewer request) lit l'hôte et réécrit le chemin vers le dossier de la PR :
  - un vrai fichier (`/assets/...`, `/favicon.ico`…) → `/pr-<numéro>/<chemin>` ;
  - une route de l'application (`/motorDesign`, `/backup`…) → `/pr-<numéro>/index.html`. La réponse d'erreur
    personnalisée de CloudFront est commune à la distribution et ne connaît pas le dossier : c'est la fonction qui fait
    ce repli.
- **Déployer une PR :** `aws s3 sync front-end/dist s3://<bucket-pr>/pr-<numéro>/ --delete`, sans Terraform ni
  création de distribution.
- **Cache :** la fonction réécrit le chemin avant la lecture du cache, chaque PR a donc ses propres entrées. Chemin à
  invalider (`/pr-<numéro>/*` ou `/*`) à vérifier au premier déploiement ; sinon s'en passer avec `Cache-Control` :
  `index.html` jamais en cache, fichiers hachés de `/assets/` en cache longtemps.
- Le `base` de Vite reste `/` : chaque PR est servie à la racine de son adresse.

### Nettoyage à la fermeture d'une PR

- Une **GitHub Action** sur `pull_request: closed` (fusionnée ou non) supprime le dossier de la PR :
  `aws s3 rm s3://<bucket-pr>/pr-<numéro>/ --recursive`.
- Accès AWS par **OIDC GitHub** : un rôle IAM que seul ce dépôt peut assumer, limité à la suppression dans le bucket
  des PR. Aucune clé AWS ni jeton Cloudflare dans GitHub : le DNS et la distribution sont communs et ne bougent pas.
- Pas de nettoyage pour les PR Dependabot, qui n'ont pas d'environnement.

### Ce qu'il faut à Claude

| Information | Secret ? | Où la mettre |
|---|---|---|
| Compte AWS (id) et région du bucket | non | `infra/terraform/env/<env>.tfvars` (commité) |
| Domaine et sous-domaines (`rocketry.open-sky.fr`, `preprod.rocketry`, `*.rocketry`) | non | `env/<env>.tfvars` |
| Noms des buckets du site (prod, préproduction, PR) | non | `env/<env>.tfvars` |
| Bucket de l'état Terraform (versionné, privé) | non | `env/<env>.s3.tfbackend` (commité) |
| Identifiant de la zone Cloudflare | non | `env/<env>.tfvars` |
| Identifiants de l'organisation et du projet CircleCI (pour l'OIDC) | non | `env/<env>.tfvars` |
| Dépôt GitHub autorisé pour l'OIDC de la GitHub Action de nettoyage | non | `env/<env>.tfvars` |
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
  id de l'organisation, `sub` limité au projet, aux tags `X.Y.Z` pour la production (les `v*` exclus) et à `main` pour la préproduction). Aucune clé AWS dans CircleCI.
- Trois contextes, `meteor-prod`, `meteor-preprod` et `meteor-pr`, avec des valeurs non secrètes, données par
  `terraform output` : `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL` (pour les
  PR, le domaine, l'adresse étant calculée dans le job).
- Cypress tourne avant tout déploiement sur le build servi dans le job ; pour la production (tag `X.Y.Z`), sur le build
  de production.
- Les anciennes variables du projet (`USER_METEOR_PASSWORD`, mot de passe du compte de test) et la clé SSH vers
  open-sky.fr ne servent plus à cette branche, mais `master` les utilise encore : **les garder** tant que l'application
  avec serveur tourne.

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

### Surveillance de la production (Checkly)

Un **URL monitor** Checkly (offre gratuite Hobby) vérifie que la production répond. Il remplace l'ancien job
`cypress-check-prod`. Le moniteur est créé dans l'interface web de Checkly : rien dans le dépôt, ni Terraform ni CLI,
ni clé d'API. Le site est statique et chaque version est testée par Cypress avant son déploiement : vérifier qu'il
répond suffit.

| Réglage | Valeur |
|---|---|
| URL | `https://rocketry.open-sky.fr/` |
| Assertion | code de statut HTTP = 200 |
| Fréquence | toutes les 5 à 10 minutes |
| Emplacements | deux (par exemple Francfort et Paris ou Londres), pour éviter les fausses alertes d'une panne réseau locale |
| Nouvel essai | activé avant d'alerter |
| Alerte | e-mail, à la panne et au retour |

- **Créer le moniteur :** Checkly > *Create* > *URL monitor*, renseigner les réglages ci-dessus, puis le canal
  e-mail dans *Alert settings*.
- **Tester l'alerte :** mettre temporairement une URL inexistante (par exemple `/n-existe-pas`), vérifier que l'e-mail
  arrive, puis remettre la bonne URL.
- **Pas surveillés :** la préproduction, les environnements de PR et l'expiration du certificat ACM (renouvelé
  automatiquement par AWS tant que son CNAME de validation reste chez Cloudflare).

## Ce qui reste à faire

- **Export des données :** `GET /export` n'existe pas encore sur `master` ; il permettra aux utilisateurs de passer
  de l'application avec serveur à celle-ci.
- **Déploiement statique :** premiers déploiements de `preprod` et `prod`, voir `todo.md`.

## Limites connues

- Les données restent dans le navigateur : il faut exporter une sauvegarde pour les garder ou les changer de
  navigateur.
- Les moteurs enregistrés sur l'ancien serveur ne sont pas repris automatiquement. Il faut les exporter puis les
  importer.
- La recherche des moteurs du commerce (conception fusée) interroge thrustcurve.org : c'est la seule fonction qui
  a besoin du réseau (autorisée dans la CSP). Sans connexion, elle affiche une erreur ; l'import d'un fichier `.eng`
  reste possible.
