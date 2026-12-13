# METEOR backend (rocket-motor-design)

Backend REST de [METEOR](https://github.com/jbgust/meteor) : calcul de moteurs à propergol solide avec la
[bibliothèque JSRM](https://github.com/jbgust/jsrm), conception de fusées (stabilité et simulation de vol),
authentification et sauvegarde des moteurs, des propergols et des fusées.

Spring Boot 4, Java 25, MySQL 8.

## Lancer en développement

```
(cd ../docker && docker compose up -d mysql)   # MySQL sur le port 3308
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev   # http://localhost:8090
```

La base de dev est réinitialisée à chaque démarrage (`src/main/resources/data-mysql.sql`).

## Tests

```
./mvnw test      # tests unitaires (surefire)
./mvnw verify    # tests unitaires et tests d'intégration *IT (failsafe)
```

## Documentation

- [Qualification de la conception fusée par OpenRocket](docs/qualification-openrocket.md) : comparaison
  des calculs de stabilité et de vol à une simulation OpenRocket de la fusée Horizon avec le moteur
  METEOR V3 F54 (test `OpenRocketQualificationTest`).
- [Réglage mémoire et redémarrage automatique en production](docs/production-memoire.md).
