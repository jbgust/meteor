# METEOR

[![CircleCI](https://circleci.com/gh/jbgust/meteor/tree/serverless.svg?style=shield)](https://circleci.com/gh/jbgust/meteor/tree/serverless)
[![Licence : GPL v3](https://img.shields.io/badge/licence-GPL%20v3-blue.svg)](LICENSE)

**Application web gratuite et open source d'astromodélisme : concevez votre fusée, équipez-la d'un moteur du commerce
ou d'un moteur à propergol solide conçu par vos soins, vérifiez sa stabilité et simulez son vol.**

👉 **[rocketry.open-sky.fr](https://rocketry.open-sky.fr/)** : sans compte, sans publicité, en français, anglais,
italien et espagnol.

*In English: METEOR is a free, open source web app for amateur rocketry. Design your solid rocket motor (any
propellant, seven grain configurations) and your rocket, check its stability and simulate its flight, all in the
browser, with no account.*

![Courbe de poussée calculée par METEOR](docs/images/moteur-courbe.png)

## Fonctionnalités

### Conception de moteurs à propergol solide

- Même modèle de calcul que le célèbre [fichier Excel SRM](https://www.nakka-rocketry.net/softw.html#SRM) de Richard
  Nakka, porté de la bibliothèque Java [JSRM](https://github.com/jbgust/jsrm).
- Sept configurations de bloc : cylindre creux (BATES), finocyl, étoile, moon burner, rod and tube, C-slot et end
  burner. Les blocs à forme reprennent l'algorithme géométrique de
  [MotorSim](https://github.com/bkuker/motorsim) de Bill Kuker.
- Tout propergol solide : propergols du catalogue (KNSB, KNDX, KNER…) ou personnalisés.
- Résultats : courbe de poussée, pression de chambre, Kn, impulsion totale et spécifique, classe du moteur,
  dimensions de la tuyère, rapport canal/col et alertes (Kn trop faible, pression trop élevée…).
- Comparaison avec une simulation précédente et export de la courbe au format RASP (`.eng`).

### Conception de fusées

- Profil de la fusée dessiné pendant la saisie : ogive, tube, ailerons, parachute et masses.
- Stabilité : centre de poussée aérodynamique (Barrowman), centre de gravité, marge statique au décollage et en fin
  de combustion.
- Simulation du vol : apogée, vitesse maximale, vitesse en sortie de rampe, ouverture du parachute et vitesse à
  l'atterrissage. Apogée à moins de 1 % d'OpenRocket sur la fusée de qualification.
- Moteur au choix : conçu dans METEOR, importé d'un fichier `.eng`, ou du commerce (Aerotech, Cesaroni, Klima…) depuis
  le catalogue de [thrustcurve.org](https://www.thrustcurve.org).
- Comparaison de plusieurs simulations sur un même graphique.

![Profil et résultats de la fusée de démonstration](docs/images/fusee-profil.png)

<img src="docs/images/fusee-vol.png" alt="Simulation du vol : altitude et vitesse en fonction du temps" width="480">

### Vos données restent chez vous

Les calculs tournent dans le navigateur et les moteurs, propergols et fusées y sont enregistrés (IndexedDB). Aucune
donnée ne part vers un serveur. La page **Sauvegarde** exporte et importe toutes les données dans un fichier JSON,
au format décrit par [`contrat/CONTRAT-EXPORT.md`](contrat/CONTRAT-EXPORT.md).

## Démarrer en local

Node.js 22.12 ou plus récent.

```bash
cd front-end
npm install
npm run dev          # serveur de développement
npm run lint         # ESLint
npm run test-unit    # tests unitaires (Vitest)
npm run build        # build de production dans dist/
```

Les tests de bout en bout (Cypress) tournent sur le build : voir [`front-end/README.md`](front-end/README.md).

## Organisation du dépôt

| Dossier | Contenu |
|---|---|
| [`front-end/`](front-end/) | L'application : Vue 3, Vuetify, Pinia, ECharts, Vite. Calcul moteur dans `src/modules/jsrm/`, calcul fusée et stockage dans `src/modules/`. |
| [`infra/`](infra/) | Infrastructure Terraform : S3, CloudFront, DNS Cloudflare. |
| [`contrat/`](contrat/) | Format d'export et d'import des données, avec son schéma JSON. |
| [`docs/`](docs/) | [Installation et déploiement](docs/installation.md). |
| [`back-end/`](back-end/) | Ancien back-end Spring Boot, conservé mais ni testé ni déployé sur cette branche. |

La branche `serverless` est la version sans back-end ; [`SERVERLESS.md`](SERVERLESS.md) détaille ses choix techniques.
L'application avec serveur reste sur la branche `master`.

## Intégration et déploiement

Un pipeline CircleCI ([`.circleci/config.yml`](.circleci/config.yml)) passe ESLint, Vitest, le build et Cypress
avant chaque déploiement :

| Environnement | Déclenché par | Adresse |
|---|---|---|
| Production | tag `X.Y.Z` | https://rocketry.open-sky.fr |
| Préproduction | push sur `main` | https://preprod.rocketry.open-sky.fr |
| Pull request | push sur une branche avec une PR ouverte | `https://pr-<numéro>.rocketry.open-sky.fr` |

## Contribuer

Les issues et les pull requests sont les bienvenues. Pour une question ou une suggestion :
[meteor@open-sky.fr](mailto:meteor@open-sky.fr?subject=METEOR).

## Crédits

- [Richard Nakka](https://www.nakka-rocketry.net/) : le modèle de calcul de SRM.
- [Bill Kuker](https://github.com/bkuker/motorsim) : l'algorithme des blocs à forme de MotorSim.
- [thrustcurve.org](https://www.thrustcurve.org) : les courbes de poussée des moteurs du commerce.
- Le projet [Open-Sky](https://astro-modelisme.open-sky.fr/) : la fusée Horizon et le moteur METEOR V3 des
  démonstrations.

## Licence

[GNU GPL v3](LICENSE).

> ⚠️ La fabrication et l'utilisation de moteurs-fusées sont dangereuses et réglementées. METEOR est un outil de calcul :
> il ne remplace ni l'encadrement d'un club, ni le respect de la réglementation de votre pays.
