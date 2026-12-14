#!/bin/bash
# Démarre METEOR pour des tests manuels : backend (serveur local du jar de la Lambda) + frontend (Vite), sans lancer aucun test.
#   start-app.sh          démarre ce qui ne tourne pas encore, puis affiche les adresses
#   start-app.sh stop     arrête le backend et Vite démarrés par ce script
#   start-app.sh restart  arrête puis redémarre (le backend est reconstruit)
set -u

# le script est dans <monorepo>/.claude/skills/start-app ; front-end/ et back-end/ sont à la racine du monorepo
REPO_DIR="$(cd "$(dirname "$0")/../../.." && pwd)"
FRONT_DIR="$REPO_DIR/front-end"
BACKEND_DIR="${BACKEND_DIR:-$REPO_DIR/back-end}"
LOG_DIR="${LOG_DIR:-${TMPDIR:-/tmp}/meteor-app}"
# adresse joignable depuis le navigateur de l'utilisateur : l'IP du conteneur (ports non publiés sur l'hôte)
APP_HOST="${APP_HOST:-$(hostname -I 2>/dev/null | awk '{print $1}')}"
APP_HOST="${APP_HOST:-localhost}"
BACK_PORT=8090
FRONT_PORT=8080
mkdir -p "$LOG_DIR"

repond() { [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$1")" = "200" ]; }

arreter() {
    for nom in backend vite; do
        f="$LOG_DIR/$nom.pid"
        if [ -f "$f" ]; then
            pkill -TERM -g "$(cat "$f")" 2>/dev/null || kill "$(cat "$f")" 2>/dev/null
            rm -f "$f"; echo "$nom arrêté"
        fi
    done
    # processus lancés hors du script ; pgrep -f trouverait aussi le shell appelant, qui contient ces motifs
    for motif in "com.rocketmotordesign.local.LocalServer" "vite --host 0.0.0.0 --port $FRONT_PORT"; do
        for pid in $(pgrep -f "$motif"); do
            [ "$pid" = "$$" ] || [ "$pid" = "$PPID" ] || kill "$pid" 2>/dev/null
        done
    done
    sleep 2
}

case "${1:-start}" in
    stop) arreter; exit 0 ;;
    restart) arreter ;;
    start) ;;
    *) echo "usage : $0 [start|stop|restart]"; exit 2 ;;
esac

# --- backend : même routeur que la Lambda, servi par com.rocketmotordesign.local.LocalServer sur 127.0.0.1 ---
if repond "http://localhost:$BACK_PORT/api/health"; then
    echo "backend : déjà lancé"
else
    echo "backend : construction du jar (sans tests)…"
    (cd "$BACKEND_DIR" && ./mvnw -B -q package -DskipTests > "$LOG_DIR/backend-build.log" 2>&1) \
        || { echo "ERREUR : construction impossible, voir $LOG_DIR/backend-build.log"; tail -20 "$LOG_DIR/backend-build.log"; exit 1; }
    echo "backend : démarrage…"
    (cd "$BACKEND_DIR" && COMPUTATION_RESPONSE_LIMIT_SIZE=4 setsid java -cp target/RocketMotorDesign-lambda.jar com.rocketmotordesign.local.LocalServer \
        > "$LOG_DIR/backend.log" 2>&1 &
     echo $! > "$LOG_DIR/backend.pid")
    for _ in $(seq 1 30); do repond "http://localhost:$BACK_PORT/api/health" && break; sleep 1; done
    repond "http://localhost:$BACK_PORT/api/health" || { echo "ERREUR : le backend ne répond pas, voir $LOG_DIR/backend.log"; tail -20 "$LOG_DIR/backend.log"; exit 1; }
    echo "backend : prêt"
fi

# --- frontend ---
if repond "http://localhost:$FRONT_PORT/"; then
    echo "frontend : déjà lancé"
else
    echo "frontend : démarrage de Vite…"
    (cd "$FRONT_DIR" && setsid npx vite \
        --host 0.0.0.0 --port $FRONT_PORT --strictPort > "$LOG_DIR/vite.log" 2>&1 &
     echo $! > "$LOG_DIR/vite.pid")
    for _ in $(seq 1 30); do repond "http://localhost:$FRONT_PORT/" && break; sleep 1; done
    repond "http://localhost:$FRONT_PORT/" || { echo "ERREUR : Vite ne répond pas, voir $LOG_DIR/vite.log"; tail -20 "$LOG_DIR/vite.log"; exit 1; }
    echo "frontend : prêt"
fi

echo
echo "Application : http://$APP_HOST:$FRONT_PORT/"
echo "API         : http://$APP_HOST:$FRONT_PORT/api (proxy Vite vers 127.0.0.1:$BACK_PORT)"
echo "Journaux    : $LOG_DIR/backend.log et $LOG_DIR/vite.log"
