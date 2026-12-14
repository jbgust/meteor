# METEOR backend (rocket-motor-design)

API de [METEOR](https://github.com/jbgust/meteor), exécutée dans une **AWS Lambda** : calcul de moteurs à
propergol solide avec la [bibliothèque JSRM](https://github.com/jbgust/jsrm), export RASP et conception de fusées
(stabilité et simulation de vol). Sans base de données ni authentification, en unités métriques uniquement.

Java 25, sans framework (Jackson, AWS Lambda Java core/events). Le jar
`target/RocketMotorDesign-lambda.jar` (maven-shade) est déployé par Terraform (`../infra/`).

- `api/ApiRouter` : routes `/api/...` (`/api/compute[/...]`, `/api/export/rasp`, `/api/rocket/compute`, `/api/health`) ;
- `lambda/MeteorHandler` : point d'entrée de la Lambda (événement URL de fonction / API Gateway v2) ;
- `local/LocalServer` : le même routeur sur `127.0.0.1:8090`, pour le développement.

## Lancer en développement

```
./mvnw package -DskipTests
java -cp target/RocketMotorDesign-lambda.jar com.rocketmotordesign.local.LocalServer   # http://127.0.0.1:8090/api
```

Le front (`npm run dev`) relaie `/api` vers ce serveur.

## Tests

```
./mvnw verify    # tests JUnit, puis jar de la Lambda
```

Variables d'environnement (facultatives) : `COMPUTATION_RESPONSE_LIMIT_SIZE`, `COMPUTATION_FINOCYL_LIMIT_SIZE`,
`COMPUTATION_MAX_SAFE_CORRECTION`, `MAX_REQUEST_BODY_BYTES`.

## Documentation

- [Qualification de la conception fusée par OpenRocket](docs/qualification-openrocket.md) : comparaison
  des calculs de stabilité et de vol à une simulation OpenRocket de la fusée Horizon avec le moteur
  METEOR V3 F54 (test `OpenRocketQualificationTest`).
