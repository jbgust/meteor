---
name: run-all-tests
description: Lance tous les tests de METEOR sans serveur — lint ESLint, tests unitaires Vitest, build Vite, puis tests e2e Cypress (cypress/e2e/IT et cypress/e2e/mock) sur le build — puis donne un bilan. À utiliser quand l'utilisateur demande de lancer tous les tests, la suite complète, de vérifier que rien n'est cassé avant un commit ou une release, ou après une montée de version (Vue, Vite...).
---

# Lancer tous les tests de METEOR

Le script `run-all-tests.sh` (à côté de ce fichier) enchaîne toutes les étapes, garde un journal par étape
et termine par un bilan. Il rend 0 si aucune étape n'a échoué ; une étape SAUTÉE n'est pas un échec mais
doit être signalée à l'utilisateur.

| Étape | Commande (dans `front-end/`) |
|---|---|
| lint | `npm run lint` |
| tests unitaires | `npm run test-unit` (Vitest) |
| build | `npm run build` (dans `dist/`) |
| e2e cypress | `npx cypress run` sur le build, servi par `vite preview` |

Aucun back-end, base de données ni identifiant n'est nécessaire. Le dossier `back-end/` n'est plus testé sur cette
branche.

## Déroulé

1. **Outils.** Node 22.12 ou plus, et de quoi lancer Cypress (binaire, et un affichage ou Xvfb). Le conteneur Claude
   (`./run-claude.sh`) fournit tout. Si Cypress ne peut pas démarrer, le script saute les e2e et le dit.

2. **Lancer le script** en arrière-plan (la suite complète dure plusieurs minutes) :

   ```bash
   <dépôt>/.claude/skills/run-all-tests/run-all-tests.sh
   ```

   - `--skip-frontend` (lint, Vitest) ou `--skip-e2e` pour ne lancer qu'une partie ;
     `--spec cypress/e2e/mock/rocketDesign.cy.js` pour un seul spec e2e. Les e2e refont le build s'il n'a pas
     été fait dans le même lancement.
   - `E2E_PORT` : port du build servi (défaut 4173, pour ne pas gêner `start-app` sur 8080).
   - `FRONTEND_URL` : tester une application déjà lancée, par exemple `https://pr-<numéro>.rocketry.open-sky.fr`,
     au lieu du build. Éviter le serveur de dev : il compile chaque page à sa première visite, ce qui peut dépasser
     les délais de Cypress.
   - `LOG_DIR` : où vont les journaux (sinon un dossier temporaire, affiché dans le bilan).

3. **Rendre compte.** Donner le bilan étape par étape avec les nombres de tests (Vitest : ligne `Tests` ; Cypress :
   specs passés ou en échec). Pour chaque échec, ouvrir le journal indiqué, citer le test et l'erreur, et donner la
   cause probable. Dire clairement ce qui a été SAUTÉ et pourquoi : ne jamais présenter une suite sautée comme passée.
   Ne pas corriger de code ni modifier d'assertions sans que l'utilisateur le demande.
