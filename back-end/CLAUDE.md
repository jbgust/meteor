# Règles pour Claude (back-end)

Les règles communes (langue, git, tests) sont dans le `CLAUDE.md` à la racine du monorepo.

## Code

- Suivre les règles du clean code.
- Utiliser la méthodologie TDD : écrire le test qui échoue avant le code.
- Aucune régression de la couverture de test.
- **Ne jamais modifier un test lié aux résultats de performance moteur** sans validation explicite de l'utilisateur.
- Conserver le découpage contrôleur → service : un contrôleur ne fait que traduire la requête et la réponse
  (`ApiResponse`), la logique métier reste dans les services.
- Pas de framework d'injection : les dépendances sont passées au constructeur et assemblées dans `ApiRouter`.
  Une interface de service seulement quand il y a plusieurs implémentations.
- Le code chargé au démarrage de la Lambda doit rester léger (SnapStart, coût) : pas de nouvelle dépendance
  lourde sans le justifier.
