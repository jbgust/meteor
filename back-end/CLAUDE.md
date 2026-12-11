# Règles pour Claude (back-end)

Les règles communes (langue, git, tests) sont dans le `CLAUDE.md` à la racine du monorepo.

## Code

- Suivre les règles du clean code.
- Utiliser la méthodologie TDD : écrire le test qui échoue avant le code.
- Aucune régression de la couverture de test.
- **Ne jamais modifier un test lié aux résultats de performance moteur** sans validation explicite de l'utilisateur.
- Conserver le modèle 3 tiers : contrôleur → service → repository. Un contrôleur ne parle pas
  directement à un repository, et la logique métier reste dans les services.
- Utiliser les interfaces comme dans les classes existantes : repositories en interfaces Spring Data
  (ex. `RocketDesignRepository`, `UserRepository`), interface de service quand il y a plusieurs
  implémentations (ex. `IMailService` → `MailService` / `FakeMailService`).
