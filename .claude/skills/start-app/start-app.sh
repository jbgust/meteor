#!/bin/bash
# Démarre METEOR pour des tests manuels : backend (profil dev) + frontend (Vite), sans lancer aucun test.
#   start-app.sh          démarre ce qui ne tourne pas encore, puis affiche les adresses
#   start-app.sh stop     arrête le backend et Vite démarrés par ce script
#   start-app.sh restart  arrête puis redémarre (le backend réinitialise la base de dev au démarrage)
set -u

FRONT_DIR="$(cd "$(dirname "$0")/../../.." && pwd)"
BACKEND_DIR="${BACKEND_DIR:-$FRONT_DIR/../backend}"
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
    for motif in "spring-boot:run" "RocketMotorDesignApplication" "vite --host 0.0.0.0 --port $FRONT_PORT"; do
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

# --- backend ---
if repond "http://localhost:$BACK_PORT/actuator/info"; then
    echo "backend : déjà lancé"
else
    if [ -z "${JASYPT_ENCRYPTOR_PASSWORD:-}" ] && [ -f "$BACKEND_DIR/.env" ]; then
        set -a; . "$BACKEND_DIR/.env"; set +a
    fi
    if [ -z "${JASYPT_ENCRYPTOR_PASSWORD:-}" ]; then
        echo "ERREUR : JASYPT_ENCRYPTOR_PASSWORD absent (environnement ou $BACKEND_DIR/.env)"; exit 1
    fi
    if ! timeout 2 bash -c "echo > /dev/tcp/localhost/3308" 2>/dev/null; then
        echo "ERREUR : MySQL de dev injoignable sur localhost:3308"; exit 1
    fi
    echo "backend : démarrage (profil dev)…"
    (cd "$BACKEND_DIR" && TZ=Europe/Paris setsid ./mvnw -B -q spring-boot:run \
        "-Dspring-boot.run.arguments=--spring.profiles.active=dev" > "$LOG_DIR/backend.log" 2>&1 &
     echo $! > "$LOG_DIR/backend.pid")
    for _ in $(seq 1 100); do repond "http://localhost:$BACK_PORT/actuator/info" && break; sleep 3; done
    repond "http://localhost:$BACK_PORT/actuator/info" || { echo "ERREUR : le backend ne répond pas, voir $LOG_DIR/backend.log"; tail -20 "$LOG_DIR/backend.log"; exit 1; }
    echo "backend : prêt"
fi

# --- frontend ---
if repond "http://localhost:$FRONT_PORT/"; then
    echo "frontend : déjà lancé (vérifier qu'il vise bien http://$APP_HOST:$BACK_PORT, sinon : restart)"
else
    echo "frontend : démarrage de Vite…"
    (cd "$FRONT_DIR" && VITE_METEOR_BACKEND_BASE_URL="http://$APP_HOST:$BACK_PORT" setsid npx vite \
        --host 0.0.0.0 --port $FRONT_PORT --strictPort > "$LOG_DIR/vite.log" 2>&1 &
     echo $! > "$LOG_DIR/vite.pid")
    for _ in $(seq 1 30); do repond "http://localhost:$FRONT_PORT/" && break; sleep 1; done
    repond "http://localhost:$FRONT_PORT/" || { echo "ERREUR : Vite ne répond pas, voir $LOG_DIR/vite.log"; tail -20 "$LOG_DIR/vite.log"; exit 1; }
    echo "frontend : prêt"
fi

echo
echo "Application : http://$APP_HOST:$FRONT_PORT/"
echo "Backend     : http://$APP_HOST:$BACK_PORT"
echo "Journaux    : $LOG_DIR/backend.log et $LOG_DIR/vite.log"
