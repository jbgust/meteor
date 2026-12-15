---
name: run-all-tests
description: Lance tous les tests de METEOR — backend (tests unitaires surefire + IT failsafe via ./mvnw verify), frontend (lint ESLint, tests unitaires Vitest, build Vite) et tests e2e Cypress (cypress/e2e/IT et cypress/e2e/mock) — puis donne un bilan. À utiliser quand l'utilisateur demande de lancer tous les tests, la suite complète, de vérifier que rien n'est cassé avant un commit ou une release, ou après une montée de version (Spring, Vue...).
---

# Lancer tous les tests de METEOR

Le script `run-all-tests.sh` (à côté de ce fichier) enchaîne toutes les étapes, garde un journal par étape
et termine par un bilan. Il rend 0 si aucune étape n'a échoué ; une étape SAUTÉE n'est pas un échec mais
doit être signalée à l'utilisateur.

| Étape | Commande | Dossier |
|---|---|---|
| backend test + IT | `./mvnw -B verify` (surefire `*Test`, failsafe `*IT`, base H2) | `back-end/` |
| frontend lint | `npm run lint` | `front-end/` |
| frontend unitaires | `npx vitest run` | `front-end/` |
| frontend build | `npx vite build` (dans `dist/`, le dossier fait pour le build) | `front-end/` |
| e2e cypress | `npx cypress run` sur `cypress/e2e/IT` et `cypress/e2e/mock` | `front-end/` |

## Déroulé

1. **Outils.** Le conteneur Claude (`docker-claude-code`, lancé par `./run-claude.sh`) fournit tout : JDK 25 (`$JAVA_HOME`), Maven,
   Node 22 et npm, Xvfb et le binaire Cypress, le client `mysql`, et une base MySQL 8 de dev (service `mysql`
   du docker-compose, joignable sur `localhost:3308` comme le veut le profil `dev`). Hors de ce conteneur,
   vérifier `java -version` (il faut un JDK 25) et exporter `JAVA_HOME` et `PATH` si besoin ; le wrapper
   `./mvnw` télécharge Maven lui-même.

2. **Prérequis des e2e.** Les specs Cypress n'ont plus besoin du backend ni d'un compte : les données sont
   enregistrées dans le navigateur (IndexedDB) et les calculs tournent en JavaScript. Chaque spec part d'une base
   locale vide, et les specs de `mock/` remplacent certaines réponses de l'adaptateur local
   (`cypress/support/mockCommands.js`). Il faut seulement :
   - Cypress capable de démarrer (binaire installé et un affichage ou Xvfb, tous deux fournis par le conteneur
     Claude). Sinon le script saute les e2e et le dit.
   - Le frontend sur `http://localhost:8080` : le script lance Vite lui-même s'il ne répond pas, et l'arrête à la
     fin.

3. **Lancer le script** en arrière-plan (la suite complète dure plusieurs minutes, le backend seul ~3 min) :

   ```bash
   <monorepo>/.claude/skills/run-all-tests/run-all-tests.sh
   ```

   - `--skip-backend`, `--skip-frontend`, `--skip-e2e` pour ne lancer qu'une partie ;
     `--spec cypress/e2e/mock/rocketDesign.cy.js` pour un seul spec e2e.
   - `BACKEND_DIR=<dossier>` pour un autre dossier backend (défaut `back-end/` du monorepo).
   - `LOG_DIR=<dossier>` pour choisir où vont les journaux (sinon un dossier temporaire, affiché dans le bilan).

4. **Rendre compte.** Donner le bilan étape par étape avec les nombres de tests (backend : tests, échecs,
   erreurs ; Vitest : ligne `Tests` ; Cypress : specs passés ou en échec). Pour chaque échec, ouvrir le journal
   indiqué (et pour le backend `back-end/target/surefire-reports/`), citer le test et l'erreur, et donner la cause
   probable. Dire clairement ce qui a été SAUTÉ et pourquoi : ne jamais présenter une suite sautée comme passée.
   Ne pas corriger de code ni modifier d'assertions sans que l'utilisateur le demande.
