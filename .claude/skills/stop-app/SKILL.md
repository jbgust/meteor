---
name: stop-app
description: Arrête l'application METEOR démarrée pour des tests manuels (backend Spring en profil dev et frontend Vite), par exemple avec le skill start-app. À utiliser quand l'utilisateur demande d'arrêter, stopper ou couper l'app, le local, le front ou le back. Ne lance AUCUN test.
---

# Arrêter METEOR

Lancer, au premier plan :

```bash
<dépôt frontend>/.claude/skills/start-app/start-app.sh stop
```

Le script du skill `start-app` arrête :
- le backend et Vite qu'il a démarrés (groupes de processus enregistrés dans `$LOG_DIR/*.pid`,
  défaut `$TMPDIR/meteor-app`) ;
- ceux lancés à la main (`spring-boot:run`, `RocketMotorDesignApplication`, `vite --host 0.0.0.0 --port 8080`).

La base MySQL de dev (service `mysql` du docker-compose) n'est pas arrêtée : le conteneur Claude en dépend.

Puis vérifier, sans lancer de test, que plus rien ne répond :

```bash
curl -s -o /dev/null -w '%{http_code}\n' --max-time 3 http://localhost:8080/       # attendu : 000
curl -s -o /dev/null -w '%{http_code}\n' --max-time 3 http://localhost:8090/actuator/info   # attendu : 000
```

Si un des deux répond encore, chercher le processus avec `ps -eo pid,args` et le signaler à l'utilisateur
plutôt que de tuer des processus au hasard.

## Rendre compte

Dire en une ou deux phrases que le backend et Vite sont arrêtés, ou ce qui tourne encore. Rappeler que
`start-app` les relance (et que le redémarrage du backend réinitialise la base de dev).
