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
- Toute autre adresse renvoie une erreur 404 : aucun appel ne part vers un serveur. Les polices (Inter et
  Space Grotesk, paquets `@fontsource`) sont servies avec l'application : la page ne charge plus rien d'Internet,
  et la CSP n'autorise que l'origine de la page.

### Page Sauvegarde (`/backup`)

- **Compteurs :** nombre de moteurs, propergols et fusées enregistrés.
- **Tout effacer :** supprime toutes les données du navigateur, après confirmation.
- **Exporter :** télécharge `meteor-sauvegarde-AAAA-MM-JJ.json`, au format `meteor-export` version 1.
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
- **Configuration :** `VITE_METEOR_BACKEND_BASE_URL` est retirée, avec `.env`, `.env.production` et
  `.env.cypress`. Il reste `.env.beta` et `.env.ci`, sélectionnés par `--mode`.
- **Traductions :** celles de la connexion, de la session, des unités impériales et du « serveur occupé » sont
  supprimées dans les 4 langues. Les textes d'aide parlent du navigateur et de la page Sauvegarde au lieu du
  compte. Sur l'accueil, le lien d'inscription est remplacé par un lien vers la page Sauvegarde.

### Présentation de la migration

- Dans `presentation/`, une présentation de 12 diapositives sur le thème d'un lancement de fusée, de T-11 à T-00.
  La diapositive « Bilan carburant » donne le coût en tokens (journaux locaux de Claude Code, au tarif API
  d'Opus 5.5) et l'estime face à un développeur :
  - `presentation-serverless.html` : un seul fichier qui s'ouvre sans rien d'autre. Flèches ou clic pour
    naviguer, P pour passer en défilement, Échap pour quitter, `?scroll` dans l'adresse pour l'ouvrir en
    défilement ;
  - `presentation-serverless.pdf` : la même, en PDF ;
  - `build.mjs` : le script qui génère le HTML. Pour le régénérer, dans `presentation/` :
    `npm install react react-dom react-icons @fontsource/inter @fontsource/space-grotesk @fontsource/jetbrains-mono`
    puis `node build.mjs`. Les polices et les icônes sont intégrées au HTML.

### Tests e2e Cypress sans back-end

- Plus de connexion ni de compte de test : `cypress.env.json` et les options `urlAuth` et `prefixProxy` sont
  retirés. Chaque spec part d'une base locale vide.
- `cypress/support/mockCommands.js` :
  - `cy.saveLocalData` et `cy.clearLocalData` écrivent la base IndexedDB ;
  - `cy.mockApi` remplace la réponse de l'adaptateur local pour une requête, à la place de `cy.intercept` ;
  - `cy.spyApi` enregistre les requêtes sans changer les réponses ;
  - `cy.waitApi('@alias')` attend l'appel suivant d'un mock, comme `cy.wait`.
  Sous Cypress, `main.js` expose Axios dans `window.meteorAxios` pour ces commandes.
- Specs supprimés : connexion, unités impériales et unité par défaut. Le test « serveur occupé » est remplacé
  par l'affichage d'une erreur de calcul.
- Les grains end burner et finocyl attendent les valeurs du calcul JavaScript : elles diffèrent de celles du
  back-end de quelques centièmes (clipper2-js au lieu de Java2D).
- Le fichier RASP attendu garde un point sur 3, comme le back-end de production. Le back-end de la CI en gardait
  un sur 4 : avec ce pas, le fichier JavaScript est identique à l'ancien.
- `defaultCommandTimeout` passe à 15 s : les grains à forme se calculent en quelques secondes.
- Le skill `run-all-tests` lance les e2e sans back-end ni `cypress.env.json`.

## Vérifications

- **Lint et build :** ils passent.
- **Vitest :** les 289 tests passent, dont ceux du client du Web Worker (plantage, rejet des calculs en attente). Ceux du calcul reprennent les valeurs attendues par les tests du back-end :
  - le grain creux donne les mêmes performances (L1672, 3603,07 Ns…) ;
  - le fichier RASP est identique à celui du serveur ;
  - la fusée de test du back-end a la même stabilité et le même vol.
- **Cypress :** les 80 tests e2e passent (23 specs), avec Vite ou sur le build servi par `vite preview` comme en CI, dont la page Sauvegarde (import, rechargement, export, suppression, ré-import).
- **Chromium, sans serveur :**
  - la conception moteur s'ouvre sans connexion ;
  - les moteurs de `export/` se calculent : Meteor V3 en F54, Meteor V3 KNDX en F79 et Finocyl K en K969 ;
  - la fusée Horizon s'ouvre et se calcule : apogée 282 m, marge de stabilité 2,46 ;
  - aucune erreur JavaScript.

## Déploiement statique

- Le dossier `back-end/` (avec son playbook), `front-end/ansible/` et `docker/` (Prometheus, Grafana, MySQL du
  back-end) sont retirés des sources ; ils restent dans l'historique git. L'ancien serveur est arrêté et nettoyé
  à part, hors du dépôt.
- Le pipeline CircleCI ne construit plus que le front : lint, Vitest, build, puis e2e Cypress sur le build servi
  par `vite preview` dans le job (sans `--env`, `--expose` ni `defaultCommandTimeout` forcé). Le déploiement envoie
  le build sur S3 et invalide CloudFront avec un rôle IAM obtenu par OIDC : `master` déploie l'environnement de
  test, un tag `v*` la production. Mise en place AWS et Cloudflare : `docs/DEPLOY-AWS.md`.
- Les skills `start-app` et `stop-app` ne lancent plus que Vite, `run-all-tests` n'a plus d'étape back-end.

## Ce qui reste à faire

- **Mettre en place AWS et Cloudflare** en suivant `docs/DEPLOY-AWS.md`, puis créer les contextes CircleCI
  `meteor-test` et `meteor-prod`. Tant qu'ils n'existent pas, les jobs de déploiement échouent.
- **`.vscode/launch.json` et `docker-claude-code/`** (travail de l'utilisateur, non modifié) : ils lancent encore
  le back-end ou sa base MySQL, et passent `VITE_METEOR_BACKEND_BASE_URL`. Sans effet sur l'application.

## Limites connues

- Les données restent dans le navigateur : il faut exporter une sauvegarde pour les garder ou les changer de
  navigateur.
- Les moteurs enregistrés sur l'ancien serveur ne sont pas repris automatiquement. Il faut les exporter puis les
  importer.
