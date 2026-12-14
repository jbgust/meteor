---
name: run-all-tests
description: Lance tous les tests de METEOR — backend (tests JUnit via ./mvnw verify, qui construit aussi le jar de la Lambda), frontend (lint ESLint, tests unitaires Vitest, build Vite) et tests e2e Cypress (cypress/e2e/IT et cypress/e2e/mock) — puis donne un bilan. À utiliser quand l'utilisateur demande de lancer tous les tests, la suite complète, de vérifier que rien n'est cassé avant un commit ou une release, ou après une montée de version (JSRM, Vue...).
---

# Lancer tous les tests de METEOR

Le script `run-all-tests.sh` (à côté de ce fichier) enchaîne toutes les étapes, garde un journal par étape
et termine par un bilan. Il rend 0 si aucune étape n'a échoué ; une étape SAUTÉE n'est pas un échec mais
doit être signalée à l'utilisateur.

| Étape | Commande | Dossier |
|---|---|---|
| backend | `./mvnw -B verify` (JUnit, puis jar `target/RocketMotorDesign-lambda.jar`) | `back-end/` |
| frontend lint | `npm run lint` | `front-end/` |
| frontend unitaires | `npx vitest run` | `front-end/` |
| frontend build | `npx vite build` (dans `dist/`) | `front-end/` |
| e2e cypress | `npx cypress run` sur `cypress/e2e/IT` et `cypress/e2e/mock` | `front-end/` |

L'infrastructure Terraform (`infra/terraform/`) n'est pas testée ici : la CI lance `terraform fmt -check` et
`terraform validate`.

## Déroulé

1. **Outils.** JDK 25 (`java -version`, sinon exporter `JAVA_HOME` et `PATH`), Node 22 et npm ; pour les e2e,
   le binaire Cypress et un affichage ou Xvfb. Le wrapper `./mvnw` télécharge Maven lui-même. Aucune base de
   données ni aucun compte de test : l'API est publique et les données sont dans le navigateur.

2. **Prérequis des e2e.** Les specs appellent l'API sous `/api`, que Vite relaie vers `http://localhost:8090`.
   Le script démarre lui-même, s'ils ne répondent pas, le backend local
   (`java -cp target/RocketMotorDesign-lambda.jar com.rocketmotordesign.local.LocalServer`) et Vite sur
   `http://localhost:8080`, et les arrête à la fin. Si Cypress ne peut pas démarrer, il saute les e2e et le dit.

3. **Lancer le script** en arrière-plan (la suite complète dure plusieurs minutes) :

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
