# Contrat d'interface : export des données du serveur vers METEOR sans serveur

## But

Avant l'arrêt du back-end, chaque utilisateur doit pouvoir télécharger depuis METEOR (branche `master`) toutes ses
données : propergols personnalisés, moteurs et fusées. Il les importe ensuite dans METEOR sans serveur (branche
`serverless`), sur la page Sauvegarde (`/backup`).

Le fichier échangé est au format **`meteor-export` version 1**, celui que la branche `serverless` exporte et importe
déjà. Le contrat est fait de trois fichiers, identiques sur les deux branches :

| Fichier | Rôle |
|---|---|
| `contrat/CONTRAT-EXPORT.md` | ce document : règles, correspondance avec la base, travail à faire côté serveur |
| `contrat/meteor-export-v1.schema.json` | schéma JSON (draft-07) : il fait foi en cas de doute |
| `contrat/exemples/meteor-export-v1-reference.json` | fichier de référence couvrant tous les cas (voir plus bas) |

Le test `front-end/tests/unit/storage/exportContract.spec.js` (branche `serverless`) vérifie que le schéma accepte le
fichier de référence et les exemples de `export/`, que le navigateur importe le fichier de référence et que son propre
export respecte le schéma.

## Structure du fichier

```json
{
  "format": "meteor-export",
  "version": 1,
  "exportedAt": "2026-12-16T09:30:00.000Z",
  "source": "meteor-server",
  "propellants": [{ "id": "<uuid>", "name": "…", "description": "…", "unit": "SI", "propellant": { … } }],
  "motors":      [{ "id": "<uuid>", "name": "…", "description": "…", "motor": { … } }],
  "rockets":     [{ "id": "<uuid>", "name": "…", "description": "…", "rocket": { … } }]
}
```

- Les trois tableaux sont **toujours présents**, vides si besoin.
- `exportedAt` : date ISO 8601 en UTC.
- `source` (facultatif) : `meteor-server` pour le serveur ; ignoré à l'import.
- Encodage UTF-8, `Content-Type: application/json`.

## Correspondance avec la base du serveur

| Fichier | Table / colonne | Règle |
|---|---|---|
| `propellants[].id` | `propellant.id` | UUID en texte, minuscules, avec tirets |
| `propellants[].name`, `description` | `name`, `description` | tels quels (`description` peut être `null`) |
| `propellants[].unit` | `unit` | `SI` ou `IMPERIAL`, **tel qu'enregistré, sans conversion** |
| `propellants[].propellant` | `json_propellant` | **objet JSON désérialisé**, jamais une chaîne |
| `motors[].id`, `name`, `description` | `motor.*` | idem |
| `motors[].motor` | `json_motor` | objet désérialisé, format moteur v3, **unités telles qu'enregistrées** (`measureUnit`) |
| `rockets[].id`, `name`, `description` | `rocket.*` | idem |
| `rockets[].rocket` | `json_rocket` | objet désérialisé, tel qu'enregistré (`SaveRocketRequest.rocket`) |

Le serveur n'exporte **que les données de l'utilisateur connecté** (`owner_id`). Aucune donnée de compte (e-mail,
rôles, dons, `owner_id`) n'apparaît dans le fichier.

### Références entre éléments

- **Moteur → propergol :** `motor.propellantId` vaut soit le code d'un propergol du catalogue (`KNSB_FINE`,
  `KNSB_COARSE`, `KNSU`, `KNDX`, `KNER_COARSE`, `KNMN_COARSE`, `KNXY`, `KNFR`, `KNPSB`), soit **l'id nu** d'un
  propergol de `propellants` (sans préfixe `CUSTOM_`, qui n'existe que dans les anciens fichiers moteur v2).
- **Fusée → moteur :** `rocket.motor.motorId` vaut l'id d'un moteur de `motors`, ou `null` quand le moteur vient d'un
  fichier `.eng` ou de thrustcurve.org. La courbe de poussée est toujours copiée dans `rocket.motor.thrustCurve` :
  la fusée se calcule même sans le moteur.
- Les ids sont conservés tels quels : un second import du même fichier **remplace** les éléments au lieu de les
  dupliquer.
- Un moteur dont le propergol personnalisé a été supprimé côté serveur reste exporté : l'import le signale
  (« propergol introuvable ») sans bloquer.

### Unités

- Le serveur exporte **sans convertir** : le navigateur convertit en métrique à l'import les propergols `IMPERIAL` et
  les moteurs `measureUnit: IMPERIAL`, avec les mêmes formules que `MeasureUnitService`
  (`front-end/src/modules/storage/metricConversion.mjs`).
- Les fusées sont toujours en métrique (mm, g, s, N, m).

### Ailerons : épaisseur et profil

Depuis l'ajout de la traînée transsonique et supersonique, `rocket.fins` a deux champs **facultatifs** :

| Champ | Valeurs | Absent ou `null` |
|---|---|---|
| `thickness` | épaisseur en mm, `0 < thickness ≤ 50` | fusée enregistrée avant son ajout : pas de traînée d'onde des ailerons |
| `crossSection` | `SQUARE`, `ROUNDED`, `AIRFOIL` | `SQUARE` |

Le serveur les exporte tels qu'enregistrés : il ne doit **pas** compléter les anciennes fusées. De même,
`flight.deploymentEvent` (`BURNOUT` ou `APOGEE`) peut être absent ou `null` (`BURNOUT`).

## Règles d'import (côté navigateur, déjà en place)

- Tout le fichier est vérifié avant d'enregistrer quoi que ce soit : un seul élément invalide et rien n'est importé.
- Un élément de même id est remplacé ; un nouvel élément dont le nom est déjà pris est renommé (« Horizon (2) »).
- Le serveur doit donc n'exporter que des éléments conformes au schéma (voir « Éléments invalides »).

## Évolution du format

- **Ajout compatible** (nouveau champ facultatif, nouvelle valeur ignorable) : on reste en version 1. Le navigateur
  doit ignorer les champs qu'il ne connaît pas. On met à jour le schéma, le fichier de référence et ce document sur
  les deux branches.
- **Changement incompatible** (champ renommé, unité changée, champ rendu obligatoire) : version 2. Le navigateur
  continue d'importer la version 1.
- Toute évolution côté serveur qui touche `json_motor`, `json_propellant` ou `json_rocket` (comme l'épaisseur des
  ailerons) doit mettre à jour ce contrat **dans le même commit**.

## Travail à faire sur `master`

### Back-end

1. **`GET /export`** (authentifié, rôle utilisateur ordinaire) : renvoie le fichier pour l'utilisateur connecté.
   - En-tête `Content-Disposition: attachment; filename="meteor-sauvegarde-AAAA-MM-JJ.json"`.
   - Éléments triés par nom, comme le navigateur.
   - Lecture via les dépôts existants, filtrés par propriétaire (les requêtes de `MotorRepository` filtrent déjà
     sur `principal.username`).
2. **Éléments invalides :** une colonne JSON illisible ou un élément non conforme au schéma est **exclu** et
   journalisé (id, type, raison), sans faire échouer l'export. Ajouter alors au fichier un champ facultatif
   `"skipped": [{ "type": "motor", "id": "…", "name": "…", "reason": "…" }]` pour que l'utilisateur sache ce qui manque
   (`reason`, facultatif : erreurs du schéma ou JSON illisible, pour le support).
3. **Valeurs saisies en texte :** les formulaires de `master` enregistrent les valeurs telles que saisies (`"6"`, `""`
   pour un champ vide). Comme le validateur du navigateur (AJV, `coerceTypes`), le serveur convertit un texte là où le
   schéma attend un nombre, un booléen ou `null` (`"6"` → `6`, `""` → `null`), puis valide : le fichier ne contient que
   des nombres.
4. **Tests :**
   - le fichier produit pour un utilisateur ayant les mêmes données que
     `contrat/exemples/meteor-export-v1-reference.json` est égal à ce fichier, à `exportedAt` près ;
   - toute réponse de `/export` est validée contre `contrat/meteor-export-v1.schema.json` (par exemple avec
     `com.networknt:json-schema-validator`, en lisant le schéma depuis `../contrat/`) ;
   - un utilisateur ne voit jamais les données d'un autre ;
   - sans authentification : 401.

### Front-end (`master`)

- Un bouton « Exporter mes données » (page compte ou liste des moteurs), qui appelle `GET /export` et télécharge le
  fichier, avec un texte qui renvoie vers la page Sauvegarde de METEOR sans serveur.
- Traductions dans les 4 langues.

## Cas couverts par le fichier de référence

| Cas | Élément |
|---|---|
| Propergol SI avec plages de pression (`burnRateDataSet`) | `KNDX personnalisé (5 plages)` |
| Propergol `IMPERIAL`, `description` `null` | `KNSU impérial` |
| Moteur à propergol du catalogue, grain creux | `Meteor V3` |
| Moteur à propergol personnalisé | `Meteor V3 KNDX` |
| Moteur à grain finocyl | `Finocyl K` |
| Moteur `IMPERIAL` à propergol `IMPERIAL` | `Meteor V3 impérial` |
| Fusée enregistrée avant l'épaisseur des ailerons (champs absents) | `Horizon` |
| Fusée avec épaisseur, profil `AIRFOIL` et éjection depuis l'apogée | `Horizon ailerons profilés` |
| Fusée à moteur `.eng` (`motorId: null`), épaisseur et profil `null` | `Horizon moteur .eng` |
