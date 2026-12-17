# Règles pour Claude

## Langue

- **Toujours répondre en français**, quelle que soit la langue de la question.

## Git

- **Ne jamais pousser** (`git push`, ni aucune autre forme de publication sur un dépôt distant).
- Ne commiter que sur demande explicite, sur la branche demandée (ou la branche courante si aucune n'est donnée).
- **Préfixer le titre de chaque commit par `Claude: `**, par exemple `Claude: Add rocket design`.
- Ne mettre dans un commit que les fichiers modifiés par Claude. Le travail en cours de l'utilisateur
  (par exemple `.gitignore`, `docker-compose.yml`, `.env.example`, `.vscode/`) reste hors des commits.
- **Tous les commits portent l'identité de l'utilisateur** (auteur et committer), celle de ses commits
  dans l'historique du dépôt, jamais une identité « Claude ». Ne pas modifier la configuration git :
  passer l'identité avec `git -c user.name=... -c user.email=...`.
- Terminer le message de commit par la ligne `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Secrets (Terraform, Cloudflare, AWS, CI)

- Les informations de déploiement et leur emplacement sont décrits dans `SERVERLESS.md` (section « Déploiement
  S3 + CloudFront »). Les secrets (jeton Cloudflare, accès AWS, état Terraform) restent dans `infra/.env.local`,
  `~/.aws/` ou le bucket d'état, jamais dans un fichier suivi.
- Ne jamais afficher un secret (`cat`, `echo`, `env`, `terraform output`), ni l'écrire dans un commit, une PR, une
  issue, le wiki ou une sortie de CI. Ne jamais demander à l'utilisateur de le coller dans le chat.
- Avant un commit touchant `infra/` ou `.circleci/` : relire `git diff --cached` et lancer
  `git grep -nIE "AKIA|BEGIN .*PRIVATE KEY|CLOUDFLARE_API_TOKEN=."`.

## Structure

- Monorepo : `front-end/` (Vue + Vite, ex-dépôt `meteor`) et `back-end/` (Spring Boot, ex-dépôt
  `rocket-motor-design`, importé avec son historique). Les règles de code du back-end sont dans `back-end/CLAUDE.md`.
- Branche `serverless` : le front-end calcule et enregistre tout dans le navigateur, sans back-end ni connexion
  (voir `SERVERLESS.md`). Le dossier `back-end/` y est conservé mais n'est plus ni testé ni déployé.
- Un seul pipeline CircleCI (`.circleci/config.yml`), front-end seul : lint, Vitest, build, puis Cypress sur le
  build servi dans le job, avant tout déploiement. La production ne se déploie que par tag `X.Y.Z` (aucun job manuel
  vers la production), la préproduction par un push sur `main`. L'application avec serveur reste sur `master` (tags
  `vX.Y.Z`), avec sa propre pipeline.

## Tests

- Lancer les tests en local n'est pas obligatoire avant un commit ou un push : le pipeline CircleCI les passe
  tous. Proposer néanmoins de les lancer (toute la suite ou les tests concernés) quand une modification le justifie.
- Pour lancer toute la suite (lint, Vitest, build, e2e Cypress sur le build), utiliser le skill `run-all-tests`
  (`.claude/skills/run-all-tests/`). Aucun back-end n'est nécessaire.
