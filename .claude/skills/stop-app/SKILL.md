---
name: stop-app
description: Arrête l'application METEOR (frontend Vite) démarrée pour des tests manuels, par exemple avec le skill start-app. À utiliser quand l'utilisateur demande d'arrêter, stopper ou couper l'app, le local ou le front. Ne lance AUCUN test.
---

# Arrêter METEOR

Lancer, au premier plan :

```bash
<dépôt>/.claude/skills/start-app/start-app.sh stop
```

Le script du skill `start-app` arrête Vite, qu'il l'ait démarré (groupe de processus enregistré dans
`$LOG_DIR/vite.pid`, défaut `$TMPDIR/meteor-app`) ou qu'il ait été lancé à la main
(`vite --host 0.0.0.0 --port 8080`).

Puis vérifier, sans lancer de test, que plus rien ne répond :

```bash
curl -s -o /dev/null -w '%{http_code}\n' --max-time 3 http://localhost:8080/   # attendu : 000
```

S'il répond encore, chercher le processus avec `ps -eo pid,args` et le signaler à l'utilisateur plutôt que de
tuer des processus au hasard.

## Rendre compte

Dire en une phrase que Vite est arrêté, ou ce qui tourne encore. Rappeler que `start-app` le relance.
