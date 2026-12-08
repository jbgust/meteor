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
| backend test + IT | `./mvnw -B verify` (surefire `*Test`, failsafe `*IT`, base H2) | `backend/` |
| frontend lint | `npm run lint` | `frontend/` |
| frontend unitaires | `npx vitest run` | `frontend/` |
| frontend build | `npx vite build` (dans `dist/`, le dossier fait pour le build) | `frontend/` |
| e2e cypress | `npx cypress run` sur `cypress/e2e/IT` et `cypress/e2e/mock` | `frontend/` |

## Déroulé

1. **Outils.** Le conteneur Claude (`frontend/docker-claude-code`) fournit tout : JDK 25 (`$JAVA_HOME`), Maven,
   Node 22 et npm, Xvfb et le binaire Cypress, le client `mysql`, et une base MySQL 8 de dev (service `mysql`
   du docker-compose, joignable sur `localhost:3308` comme le veut le profil `dev`). Hors de ce conteneur,
   vérifier `java -version` (il faut un JDK 25) et exporter `JAVA_HOME` et `PATH` si besoin ; le wrapper
   `./mvnw` télécharge Maven lui-même.

2. **Prérequis des e2e.** Tous les specs Cypress, y compris ceux de `mock/`, se connectent au backend
   (`POST <backend>/auth/signin` avec le compte de `frontend/cypress.env.json`). Il faut donc :
   - le backend lancé en profil `dev` sur une base MySQL de dev contenant ce compte. S'il ne tourne pas et que
     `JASYPT_ENCRYPTOR_PASSWORD` est défini dans l'environnement, le lancer en arrière-plan depuis `backend/` :
     `./mvnw -B -q spring-boot:run "-Dspring-boot.run.arguments=--spring.profiles.active=dev"`
     (ajouter `--spring.datasource.url=...` si la base n'est pas celle par défaut), et attendre qu'il réponde
     sur `http://localhost:8090`. Au premier démarrage sur une base vide, Flyway crée le schéma et
     `data-mysql.sql` insère le compte de test. Le backend doit tourner dans le même fuseau horaire que MySQL
     (`TZ=Europe/Paris`, réglé par le docker-compose du conteneur Claude) : les jetons de test sont datés avec
     `NOW()` côté base, et un décalage rend `expired-token` encore valide, ce qui fait échouer
     `IT/authentication.cy.js` (« Should ask for new validation link »). Dans le conteneur Claude, `JASYPT_ENCRYPTOR_PASSWORD` vient du
     `.env` du backend (chargé par le docker-compose) ; s'il manque, demander à l'utilisateur de le renseigner
     ou accepter que les e2e soient sautés.
   - Cypress capable de démarrer (binaire installé et un affichage ou Xvfb, tous deux fournis par le conteneur
     Claude). Sinon le script saute les e2e et le dit.
   - Le frontend sur `http://localhost:8080` : le script lance Vite lui-même s'il ne répond pas, branché sur
     `BACKEND_URL`, et l'arrête à la fin.

   Ne jamais afficher le mot de passe de `cypress.env.json` ni `JASYPT_ENCRYPTOR_PASSWORD`.

3. **Lancer le script** en arrière-plan (la suite complète dure plusieurs minutes, le backend seul ~3 min) :

   ```bash
   BACKEND_URL=http://<hôte du backend>:8090 <dépôt frontend>/.claude/skills/run-all-tests/run-all-tests.sh
   ```

   - `BACKEND_URL` : défaut `http://172.17.0.1:8090` (celui de `.env.cypress`). Le docker-compose du conteneur
     Claude le règle sur `http://localhost:8090`, où répond le backend lancé dans le conteneur.
   - `--skip-backend`, `--skip-frontend`, `--skip-e2e` pour ne lancer qu'une partie ;
     `--spec cypress/e2e/mock/rocketDesign.cy.js` pour un seul spec e2e.
   - `BACKEND_DIR=<dossier>` si le backend n'est pas cloné à côté du frontend (défaut `../backend`).
   - `LOG_DIR=<dossier>` pour choisir où vont les journaux (sinon un dossier temporaire, affiché dans le bilan).

4. **Rendre compte.** Donner le bilan étape par étape avec les nombres de tests (backend : tests, échecs,
   erreurs ; Vitest : ligne `Tests` ; Cypress : specs passés ou en échec). Pour chaque échec, ouvrir le journal
   indiqué (et pour le backend `backend/target/surefire-reports/`), citer le test et l'erreur, et donner la cause
   probable. Dire clairement ce qui a été SAUTÉ et pourquoi : ne jamais présenter une suite sautée comme passée.
   Ne pas corriger de code ni modifier d'assertions sans que l'utilisateur le demande.
