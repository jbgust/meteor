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

## Structure

- Monorepo : `front-end/` (Vue + Vite, ex-dépôt `meteor`), `back-end/` (API Java exécutée dans une AWS Lambda,
  ex-dépôt `rocket-motor-design`, importé avec son historique) et `infra/` (Terraform : S3 + CloudFront + Lambda).
  Les règles de code du back-end sont dans `back-end/CLAUDE.md`.
- Ni base de données ni comptes : l'API est publique et sans état, les données de l'utilisateur sont dans son
  navigateur (localStorage). Unités métriques uniquement.
- Un seul pipeline CircleCI (`.circleci/config.yml`) : le back-end et le front-end sont déployés ensemble par un
  seul job (`terraform-deploy`), et la production ne se déploie que par tag `v*` (aucun job manuel vers la production).

## Tests

- Lancer les tests en local n'est pas obligatoire avant un commit ou un push : le pipeline CircleCI les passe
  tous. Proposer néanmoins de les lancer (toute la suite ou les tests concernés) quand une modification le justifie.
- Pour lancer toute la suite (backend tests + IT, frontend lint, Vitest, build, e2e Cypress), utiliser le skill
  `run-all-tests` (`.claude/skills/run-all-tests/`). Il prend le back-end dans `back-end/` et démarre lui-même le serveur local pour les e2e.
