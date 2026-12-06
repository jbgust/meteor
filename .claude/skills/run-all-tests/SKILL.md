---
name: run-all-tests
description: Lance tous les tests de METEOR — backend (tests unitaires surefire + IT failsafe via ./mvnw verify), frontend (lint ESLint, tests unitaires Vitest, build Vite) et tests e2e Cypress (cypress/e2e/IT et cypress/e2e/mock) — puis donne un bilan. À utiliser quand l'utilisateur demande de lancer tous les tests, la suite complète, de vérifier que rien n'est cassé avant un commit ou une release, ou après une montée de version (jsrm, Spring, Vue...).
---

# Lancer tous les tests de METEOR

Le script `run-all-tests.sh` (à côté de ce fichier) enchaîne toutes les étapes, garde un journal par étape
et termine par un bilan. Il rend 0 si aucune étape n'a échoué ; une étape SAUTÉE n'est pas un échec mais
doit être signalée à l'utilisateur.

| Étape | Commande | Dossier |
|---|---|---|
| backend test + IT | `./mvnw -B verify` (surefire `*Test`, failsafe `*IT`, base H2) | `backend/` |
| frontend lint | `npm run lint` | `frontend/` |
| frontend unitaires | `npx vitest run` | `frontend/` |
| frontend build | `npx vite build` dans un dossier temporaire (jamais dans `dist/`, l'utilisateur y range des fichiers) | `frontend/` |
| e2e cypress | `npx cypress run` sur `cypress/e2e/IT` et `cypress/e2e/mock` | `frontend/` |

## Déroulé

1. **Java 25.** Le backend demande un JDK 25. Vérifier `java -version` ; s'il n'est pas en 25, chercher un JDK 25
   (`$JAVA_HOME`, `/usr/lib/jvm`, ou dans le conteneur Claude le dossier `tools/` du scratchpad) et exporter
   `JAVA_HOME` et `PATH` avant de lancer le script. Le wrapper `./mvnw` télécharge Maven lui-même.

2. **Prérequis des e2e.** Tous les specs Cypress, y compris ceux de `mock/`, se connectent au backend
   (`POST <backend>/auth/signin` avec le compte de `frontend/cypress.env.json`). Il faut donc :
   - le backend lancé en profil `dev` sur une base MySQL de dev contenant ce compte. S'il ne tourne pas et que
     `JASYPT_ENCRYPTOR_PASSWORD` est défini dans l'environnement, le lancer en arrière-plan depuis `backend/` :
     `./mvnw -B -q spring-boot:run "-Dspring-boot.run.arguments=--spring.profiles.active=dev"`
     (ajouter `--spring.datasource.url=...` si la base n'est pas celle par défaut), et attendre qu'il réponde ;
     sinon demander à l'utilisateur de le démarrer ou accepter que les e2e soient sautés.
   - Cypress capable de démarrer (binaire installé et un affichage ou Xvfb). Sans Xvfb (cas du conteneur
     Claude), le script saute les e2e et le dit.
   - Le frontend sur `http://localhost:8080` : le script lance Vite lui-même s'il ne répond pas, branché sur
     `BACKEND_URL`, et l'arrête à la fin.

   Ne jamais afficher le mot de passe de `cypress.env.json` ni `JASYPT_ENCRYPTOR_PASSWORD`.

3. **Lancer le script** en arrière-plan (la suite complète dure plusieurs minutes, le backend seul ~3 min) :

   ```bash
   BACKEND_URL=http://<hôte du backend>:8090 <dépôt frontend>/.claude/skills/run-all-tests/run-all-tests.sh
   ```

   - `BACKEND_URL` : défaut `http://172.17.0.1:8090` (celui de `.env.cypress`). Dans le conteneur Claude, le
     backend de dev répond sur l'IP du conteneur (par exemple `http://172.19.0.2:8090`).
   - `--skip-backend`, `--skip-frontend`, `--skip-e2e` pour ne lancer qu'une partie ;
     `--spec cypress/e2e/mock/rocketDesign.cy.js` pour un seul spec e2e.
   - `BACKEND_DIR=<dossier>` si le backend n'est pas cloné à côté du frontend (défaut `../backend`).
   - `LOG_DIR=<dossier>` pour choisir où vont les journaux (sinon un dossier temporaire, affiché dans le bilan).

4. **Rendre compte.** Donner le bilan étape par étape avec les nombres de tests (backend : tests, échecs,
   erreurs ; Vitest : ligne `Tests` ; Cypress : specs passés ou en échec). Pour chaque échec, ouvrir le journal
   indiqué (et pour le backend `backend/target/surefire-reports/`), citer le test et l'erreur, et donner la cause
   probable. Dire clairement ce qui a été SAUTÉ et pourquoi : ne jamais présenter une suite sautée comme passée.
   Ne pas corriger de code ni modifier d'assertions sans que l'utilisateur le demande.
