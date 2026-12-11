# Qualification de la conception fusée par OpenRocket

Le test `OpenRocketQualificationTest`
(`src/test/java/com/rocketmotordesign/rocket/service/`) vérifie que les algorithmes de conception fusée
(`StabilityCalculator`, `FlightSimulator`, `RocketService`) donnent des résultats réalistes. Pour cela, il
les compare à une simulation OpenRocket de la même fusée.

Les autres tests (`StabilityCalculatorTest`, `FlightSimulatorTest`, `AtmosphereTest`…) vérifient que les
équations sont bien codées, sur des cas calculés à la main. Ce test-ci vérifie le modèle complet par
rapport à un logiciel de référence.

## Référence

| | |
|---|---|
| Logiciel | OpenRocket 23.09, simulateur RK4, calcul aérodynamique de Barrowman |
| Fusée | Horizon-Meteor-F54, fichier `src/test/resources/openrocket/horizon-meteor-f54.ork`, « Simulation 3 » |
| Moteur | METEOR V3 F54, export RASP `src/test/resources/openrocket/meteor-v3-f54.eng` |
| Conditions | rampe de 1 m, verticale, altitude 0 m, atmosphère ISA, vent moyen 2 m/s |

Les fichiers d'origine sont dans `openrocket/`. Ce dossier est ignoré par git, et le test utilise donc la
copie placée dans `src/test/resources/openrocket/`. L'export CSV complet de la simulation
(`openrocket/horizon-meteor-f54-openrocket-simulation-export.csv`) n'est pas versionné. Il a servi à
relever le CP, le CG et le Cd.

Origine des valeurs de référence :
- **valeurs de vol** : attribut `flightdata` de la simulation dans le `.ork` ;
- **CP** : export CSV à t = 2 s, à incidence nulle (0,05°), où le CP de Barrowman est comparable ;
- **CG au décollage** : export CSV à t = 0,01 s ;
- **CG après combustion** : export CSV après t = 1,222 s ;
- **masses** : moteur plein (155 g) + structure, et moteur vide (93 g) + structure.

## Saisie de la fusée

| Élément | OpenRocket | Saisie METEOR |
|---|---|---|
| Ogive | ogive, 100 mm, masse forcée à 25 g | `OGIVE`, 100 mm, 25 g |
| Corps | corps carbone 700 mm / 291 g + bloc ailerons 110 mm / 87 g, Ø 50 mm | tube 810 mm, Ø 50 mm, 0 g, plus deux masses ponctuelles : 291 g à 450 mm et 87 g à 855 mm |
| Ailerons | 3 trapézoïdaux, emplanture 94,5, saumon 45, flèche 49,5, envergure 49,5 mm, au ras de l'arrière, masse forcée à 0 g | identique |
| Parachute (masse) | 86 g, 80 mm sous le haut du corps, longueur pliée 170 mm | 86 g à 265 mm |
| Support parachute | 26,6 g, 250 mm sous le haut du corps, longueur 25 mm | 26,6 g à 362,5 mm |
| SEP | 92 g, à 20 mm du bas du corps carbone, longueur 120 mm | 92 g à 720 mm |
| Moteur | F54, Ø 32 × 155 mm, 155 g plein, 62 g de propergol, dépasse de 30 mm | lu dans le `.eng` : Ø 32 × 155 mm, 93 g à vide, 62 g de propergol, au ras de l'arrière |
| Traînée | Cd calculé de 0,575 à 0,583 pendant la montée | Cd constant de 0,58, la moyenne OpenRocket pendant la montée |
| Parachute | Ø 600 mm, Cd « auto » (0,8), ouvert 10 s après le lancement | Ø 600 mm, Cd 0,8, délai de 10 s moins la durée de combustion, compté depuis la fin de combustion |

Les positions sont mesurées depuis la pointe de l'ogive. Notre modèle n'accepte qu'un seul tube. Si on
saisissait un tube unique de 378 g, son CG serait au milieu, à 505 mm, alors que le CG réel des deux tubes
est à 543 mm. La marge de stabilité serait alors surestimée d'environ 0,4 calibre. C'est pour cela que
la masse des tubes est saisie sous forme de masses ponctuelles placées à leurs propres CG.

## Résultats

| Grandeur | OpenRocket | METEOR | Écart | Tolérance |
|---|---|---|---|---|
| Masse au décollage | 762,6 g | 762,6 g | 0 | ±1 g |
| Masse après combustion | 700,6 g | 700,6 g | 0 | ±1 g |
| CP | 673,5 mm | 673,7 mm | +0,2 mm | ±10 mm |
| CG au décollage | 576,4 mm | 569,9 mm | −6,5 mm | ±10 mm |
| CG après combustion | 551,2 mm | 546,6 mm | −4,6 mm | ±10 mm |
| Marge de stabilité après combustion | 2,45 cal | 2,54 cal | +0,1 cal | ±0,3 cal |
| Apogée | 273,2 m | 274,0 m | +0,3 % | ±5 % |
| Temps jusqu'à l'apogée | 7,86 s | 7,87 s | +0,2 % | ±5 % |
| Vitesse max | 76,3 m/s | 76,4 m/s | +0,1 % | ±5 % |
| Accélération max | 89,7 m/s² | 92,3 m/s² | +2,8 % | ±5 % |
| Mach max | 0,225 | 0,225 | −0,1 % | ±5 % |
| Vitesse en sortie de rampe | 9,49 m/s | 9,13 m/s | −3,7 % | ±5 % |
| Vitesse au déploiement | 19,3 m/s | 20,6 m/s | +6,5 % | ±10 % |
| Vitesse à l'impact | 7,04 m/s | 7,03 m/s | −0,2 % | ±5 % |
| Durée du vol | 45,25 s | 45,17 s | −0,2 % | ±5 % |

Mesures prises le 8 décembre 2026.

## Analyse des écarts

- **CG (4 à 6 mm plus en avant) :** le moteur dépasse de 30 mm à l'arrière dans OpenRocket. METEOR le
  place au ras du tube, ce qui avance le CG de 155 g × 30 mm / 762 g ≈ 6 mm au décollage, et de
  93 g × 30 mm / 701 g ≈ 4 mm après combustion. C'est cohérent avec les écarts mesurés.
- **Marge de stabilité (+0,1 cal) :** elle découle de l'écart de CG ci-dessus.
- **Accélération max (+2,8 %) et vitesse en sortie de rampe (−3,7 %) :** au tout début du vol, le Cd
  d'OpenRocket est plus élevé (0,73 au décollage, à cause de la traînée de frottement à faible nombre de
  Reynolds), alors que METEOR applique 0,58 partout. Le décollage diffère aussi : METEOR décolle dès que
  la poussée dépasse le poids, à 0,006 s, contre 0,04 s dans OpenRocket.
- **Vitesse au déploiement (+6,5 %, tolérance de 10 %) :** OpenRocket ouvre bien le parachute à 10 s, à
  19,32 m/s et 252,5 m. Après l'apogée, il simule l'orientation de la fusée (3 DOF) et le vent : la
  fusée retombe avec une forte incidence et freine davantage. METEOR ne simule que la verticale (1 DOF)
  et garde la même traînée qu'à la montée, donc la fusée chute presque librement. C'est une limite
  connue du modèle, et non un défaut de calcul.

## Limites du modèle METEOR mises en évidence

- simulation verticale à un degré de liberté, sans vent ni incidence ;
- Cd constant pendant tout le vol, à saisir par l'utilisateur (ici repris d'OpenRocket) ;
- CP de Barrowman à incidence nulle : le CP réel recule quand l'incidence est faible et avance quand elle
  est forte (641 mm à 3,9° dans OpenRocket) ;
- moteur toujours au ras de l'arrière du tube ;
- un seul tube de corps.

## Lancer le test

```
./mvnw test -Dtest=OpenRocketQualificationTest
```

## Mettre à jour la référence

1. Exporter depuis OpenRocket le `.ork` (simulation à jour), le `.eng` du moteur et l'export CSV, dans
   `openrocket/`.
2. Copier le `.ork` et le `.eng` dans `src/test/resources/openrocket/`.
3. Reprendre dans le test la description de la fusée (`horizonMeteorF54()`) et les constantes `OR_*` :
   valeurs de vol dans `flightdata`, CP et CG relevés dans le CSV.
4. Mettre à jour les tableaux de ce document.
