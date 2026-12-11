# Coût Claude Code de la fonctionnalité « Conception fusée »

Estimation réalisée le 8 décembre 2026 à partir des transcriptions des sessions Claude Code du projet
(4 au 8 décembre 2026, 18 sessions, couvrant les dépôts frontend, backend et jsrm).

## Résultat

| Périmètre | Relu depuis le cache | Écrit dans le cache | Entrée non cachée | Sortie | Coût |
|---|---:|---:|---:|---:|---:|
| Conception fusée (cœur) | 91,3 M | 1,13 M | 1 300 | 475 k | **36,80 $** |
| Annexes liées | 19,8 M | 0,19 M | 450 | 93 k | 7,35 $ |
| **Total** | **111 M** | **1,32 M** | **1 750** | **568 k** | **≈ 44 $** |

Pour comparaison, l'ensemble des sessions du projet représente environ 110 $. La conception fusée en
pèse donc environ un tiers.

Le montant est un **équivalent tarif API**. Avec un abonnement claude.ai, ce travail est inclus dans
l'abonnement et n'est pas facturé en plus.

## Ce qui est compté

### Cœur de la fonctionnalité (≈ 36,80 $)

| Travail | Coût approximatif |
|---|---:|
| Création du module : menu, backend et frontend, refonte de l'ergonomie, masses, moteur Meteor V3, commit de la v1 | 20,20 $ |
| Test e2e Horizon, enquête sur le menu absent en CI, commits | 3,70 $ |
| Rôle bêta-testeur (backend + frontend), tests et commits associés | 3,70 $ |
| Moteur de test 155 mm / 93 g, qualification OpenRocket, `data-mysql.sql`, page d'accueil avec démo, documentation rocket, correction du tableau des masses | 9,20 $ |

### Annexes liées (≈ 7,35 $)

- Suivi des pipelines CircleCI et du déploiement (`/jsrm/rockets` en 503, playbook).
- Réglages mémoire et redémarrage automatique du VPS.
- Lancement de la suite complète de tests.

### Exclu

Visualisation et animation des grains, refonte graphique, internationalisation, décorations de Noël,
mise à jour de jsrm et du star grain, icône tuyère, documentation motor design.

## Méthode

- Les tokens viennent des champs `usage` des réponses enregistrées dans les transcriptions. Chaque
  réponse n'est comptée qu'une fois, même si elle apparaît plusieurs fois pendant le streaming.
- La consommation est attribuée demande par demande : tout ce qui suit une demande de l'utilisateur,
  jusqu'à la suivante, lui est imputé.
- Pour les demandes qui mêlaient deux sujets, le partage est arbitraire :
  - parachute + page d'accueil + star grain : 80 % conception fusée ;
  - documentation motor + rocket : 50 %.

### Tarifs utilisés (Claude Opus 5.5, par million de tokens)

| Type de token | Prix |
|---|---:|
| Entrée | 4,00 $ |
| Sortie | 20,00 $ |
| Relecture du cache | 0,20 $ |
| Écriture dans le cache (1 h) | 8,00 $ (hypothèse : le double du prix d'entrée) |

Les quelques appels faits par Claude Haiku 5.5 sont comptés à son propre tarif, et leur poids est négligeable.

## Lecture

- Plus de 80 % des tokens sont des relectures du contexte depuis le cache. Elles coûtent 20 fois moins
  cher qu'une entrée normale, mais pèsent quand même environ la moitié du coût : les sessions longues
  relisent tout leur contexte à chaque appel d'outil.
- Les tokens de sortie (code, documentation, réponses) représentent environ un quart du coût.
- Les pistes pour réduire le coût : des sessions plus courtes, ciblées sur une tâche, et
  regrouper les petites demandes.
