#!/bin/bash
# Démarre METEOR (Vite) pour des tests manuels, sans lancer aucun test. Il n'y a plus de back-end :
# les données sont dans le navigateur et les calculs tournent en JavaScript.
#   start-app.sh          démarre Vite s'il ne tourne pas encore, puis affiche l'adresse
#   start-app.sh stop     arrête Vite
#   start-app.sh restart  arrête puis redémarre
set -u

# le script est dans <dépôt>/.claude/skills/start-app ; front-end/ est à la racine du dépôt
REPO_DIR="$(cd "$(dirname "$0")/../../.." && pwd)"
FRONT_DIR="$REPO_DIR/front-end"
LOG_DIR="${LOG_DIR:-${TMPDIR:-/tmp}/meteor-app}"
# adresse joignable depuis le navigateur de l'utilisateur : l'IP du conteneur (ports non publiés sur l'hôte)
APP_HOST="${APP_HOST:-$(hostname -I 2>/dev/null | awk '{print $1}')}"
APP_HOST="${APP_HOST:-localhost}"
FRONT_PORT=8080
mkdir -p "$LOG_DIR"

repond() { [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$1")" = "200" ]; }

arreter() {
    f="$LOG_DIR/vite.pid"
    if [ -f "$f" ]; then
        pkill -TERM -g "$(cat "$f")" 2>/dev/null || kill "$(cat "$f")" 2>/dev/null
        rm -f "$f"; echo "vite arrêté"
    fi
    # Vite lancé hors du script ; pgrep -f trouverait aussi le shell appelant, qui contient ce motif
    for pid in $(pgrep -f "vite --host 0.0.0.0 --port $FRONT_PORT"); do
        [ "$pid" = "$$" ] || [ "$pid" = "$PPID" ] || kill "$pid" 2>/dev/null
    done
    sleep 2
}

case "${1:-start}" in
    stop) arreter; exit 0 ;;
    restart) arreter ;;
    start) ;;
    *) echo "usage : $0 [start|stop|restart]"; exit 2 ;;
esac

if repond "http://localhost:$FRONT_PORT/"; then
    echo "frontend : déjà lancé"
else
    echo "frontend : démarrage de Vite…"
    (cd "$FRONT_DIR" && setsid npx vite --host 0.0.0.0 --port $FRONT_PORT --strictPort > "$LOG_DIR/vite.log" 2>&1 &
     echo $! > "$LOG_DIR/vite.pid")
    for _ in $(seq 1 30); do repond "http://localhost:$FRONT_PORT/" && break; sleep 1; done
    repond "http://localhost:$FRONT_PORT/" || { echo "ERREUR : Vite ne répond pas, voir $LOG_DIR/vite.log"; tail -20 "$LOG_DIR/vite.log"; exit 1; }
    echo "frontend : prêt"
fi

echo
echo "Application : http://$APP_HOST:$FRONT_PORT/"
echo "Journal     : $LOG_DIR/vite.log"
