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
- Toute autre adresse renvoie une erreur 404 : aucun appel ne part vers un serveur. Seules les polices Google
  sont encore chargées depuis Internet.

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
- **Vitest :** les tests passent. Ceux du calcul reprennent les valeurs attendues par les tests du back-end :
  - le grain creux donne les mêmes performances (L1672, 3603,07 Ns…) ;
  - le fichier RASP est identique à celui du serveur ;
  - la fusée de test du back-end a la même stabilité et le même vol.
- **Chromium, sans serveur :**
  - la conception moteur s'ouvre sans connexion ;
  - les moteurs de `export/` se calculent : Meteor V3 en F54, Meteor V3 KNDX en F79 et Finocyl K en K969 ;
  - la fusée Horizon s'ouvre et se calcule : apogée 282 m, marge de stabilité 2,46 ;
  - aucune erreur JavaScript.

## Ce qui reste à faire

- **Tests e2e Cypress :** ceux qui passent par la connexion ou par le back-end vont échouer. Il faut les
  réécrire.
- **Pipeline CircleCI et dossier `back-end/` :** le pipeline compile et déploie toujours le back-end. Il faut
  retirer le back-end, puis déployer le front en statique, par exemple sur S3 avec CloudFront.
- **Configuration :** `VITE_METEOR_BACKEND_BASE_URL` ne sert plus.
- **Traductions :** celles de la connexion, de la session et des unités impériales ne servent plus. Elles
  peuvent être supprimées.
- **Polices :** elles sont chargées depuis Google Fonts. On peut les servir avec l'application.

- **Node :** Vite 8 et Rolldown demandent Node 20.19, ou 22.12 et plus. Avec une version plus ancienne, le
  front ne démarre pas (« Cannot find native binding »). On pourrait ajouter `engines` dans
  `front-end/package.json`.

## Limites connues

- Les données restent dans le navigateur : il faut exporter une sauvegarde pour les garder ou les changer de
  navigateur.
- Les moteurs enregistrés sur l'ancien serveur ne sont pas repris automatiquement. Il faut les exporter puis les
  importer.
