#!/usr/bin/env bash
# Lance tous les tests de METEOR : backend (unitaires + IT), frontend (lint, unitaires, build) et e2e Cypress.
# Usage : run-all-tests.sh [--skip-backend] [--skip-frontend] [--skip-e2e] [--spec <motif cypress>]
# Variables :
#   BACKEND_URL  backend utilisé par les e2e (défaut http://172.17.0.1:8090, comme .env.cypress)
#   FRONTEND_URL frontend testé par Cypress (défaut http://localhost:8080, baseUrl de cypress.config.js)
#   BACKEND_DIR  dépôt backend (défaut : ../backend, à côté du frontend)
#   LOG_DIR      dossier des journaux (défaut : un dossier temporaire)
# Code de sortie : 0 si aucune étape n'échoue (une étape SAUTÉE n'est pas un échec, elle est signalée).

set -u
# Le script est dans frontend/.claude/skills/run-all-tests ; le backend est cloné à côté du frontend.
FRONTEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
BACKEND_DIR="${BACKEND_DIR:-$(dirname "$FRONTEND_DIR")/backend}"
BACKEND_URL="${BACKEND_URL:-http://172.17.0.1:8090}"
FRONTEND_URL="${FRONTEND_URL:-http://localhost:8080}"
LOG_DIR="${LOG_DIR:-$(mktemp -d -t meteor-tests-XXXXXX)}"
mkdir -p "$LOG_DIR"

RUN_BACKEND=1 RUN_FRONTEND=1 RUN_E2E=1 SPEC=""
while [ $# -gt 0 ]; do
    case "$1" in
        --skip-backend) RUN_BACKEND=0 ;;
        --skip-frontend) RUN_FRONTEND=0 ;;
        --skip-e2e) RUN_E2E=0 ;;
        --spec) SPEC="$2"; shift ;;
        *) echo "Option inconnue : $1" >&2; exit 2 ;;
    esac
    shift
done

declare -a RESULTS=()
FAILED=0
record() { # record <étape> <OK|ÉCHEC|SAUTÉ> <détail>
    RESULTS+=("$(printf '%-22s %-7s %s' "$1" "$2" "$3")")
    [ "$2" = "ÉCHEC" ] && FAILED=1
    echo ">>> $1 : $2 $3"
}
step() { # step <étape> <journal> <commande...> : lance la commande dans le dossier courant
    local name="$1" log="$LOG_DIR/$2"; shift 2
    echo ">>> $name ($log)"
    if "$@" > "$log" 2>&1; then return 0; else return 1; fi
}
reachable() { curl -s -o /dev/null --max-time 5 "$1"; }

# ---------- Backend : surefire (*Test) + failsafe (*IT) ----------
if [ "$RUN_BACKEND" = 1 ]; then
    cd "$BACKEND_DIR"
    if ! java -version 2>&1 | grep -q 'version "25'; then
        record "backend" "ÉCHEC" "Java 25 requis (JAVA_HOME=${JAVA_HOME:-non défini})"
    else
        rm -rf target/surefire-reports
        step "backend mvn verify" backend.log ./mvnw -B verify; status=$?
        counts=$(cat target/surefire-reports/TEST-*.xml 2>/dev/null | grep -o '<testsuite [^>]*>' | awk '
            { for (i = 1; i <= NF; i++) { split($i, kv, "="); gsub(/"/, "", kv[2]);
                if (kv[1] == "tests") t += kv[2]; else if (kv[1] == "failures") f += kv[2];
                else if (kv[1] == "errors") e += kv[2]; else if (kv[1] == "skipped") s += kv[2] } }
            END { printf "%d tests, %d échecs, %d erreurs, %d ignorés", t, f, e, s }')
        if [ $status = 0 ]; then record "backend test + IT" "OK" "$counts"
        else record "backend test + IT" "ÉCHEC" "$counts, voir $LOG_DIR/backend.log"; fi
    fi
fi

# ---------- Frontend : lint, Vitest, build ----------
if [ "$RUN_FRONTEND" = 1 ]; then
    cd "$FRONTEND_DIR"
    [ -d node_modules ] || step "npm ci" npm-ci.log npm ci

    if step "frontend lint" lint.log npm run lint; then record "frontend lint" "OK" ""
    else record "frontend lint" "ÉCHEC" "voir $LOG_DIR/lint.log"; fi

    step "frontend vitest" vitest.log npx vitest run; status=$?
    summary=$(grep -E '^\s+Tests\s' "$LOG_DIR/vitest.log" | sed 's/\x1b\[[0-9;]*m//g; s/^ *//' | tail -1)
    if [ $status = 0 ]; then record "frontend unitaires" "OK" "$summary"
    else record "frontend unitaires" "ÉCHEC" "$summary, voir $LOG_DIR/vitest.log"; fi

    # Build dans un dossier temporaire : un build dans dist/ effacerait ce que l'utilisateur y a mis.
    if step "frontend build" build.log npx vite build --outDir "$LOG_DIR/dist" --emptyOutDir; then
        record "frontend build" "OK" ""
    else record "frontend build" "ÉCHEC" "voir $LOG_DIR/build.log"; fi
fi

# ---------- E2E Cypress (cypress/e2e/IT + cypress/e2e/mock) ----------
if [ "$RUN_E2E" = 1 ]; then
    cd "$FRONTEND_DIR"
    VITE_PID=""
    if [ ! -f cypress.env.json ]; then
        record "e2e cypress" "SAUTÉ" "cypress.env.json absent (identifiants du compte de test)"
    elif ! reachable "$BACKEND_URL"; then
        record "e2e cypress" "SAUTÉ" "backend injoignable sur $BACKEND_URL (profil dev à lancer)"
    elif ! npx cypress verify > "$LOG_DIR/cypress-verify.log" 2>&1; then
        record "e2e cypress" "SAUTÉ" "Cypress ne peut pas démarrer (Xvfb ou binaire manquant), voir $LOG_DIR/cypress-verify.log"
    else
        if ! reachable "$FRONTEND_URL"; then
            port="${FRONTEND_URL##*:}"
            echo ">>> démarrage de Vite sur le port $port (backend $BACKEND_URL)"
            VITE_METEOR_BACKEND_BASE_URL="$BACKEND_URL" setsid npx vite --port "$port" --strictPort \
                > "$LOG_DIR/vite.log" 2>&1 &
            VITE_PID=$!
            for _ in $(seq 1 60); do reachable "$FRONTEND_URL" && break; sleep 1; done
        fi
        if ! reachable "$FRONTEND_URL"; then
            record "e2e cypress" "ÉCHEC" "frontend injoignable sur $FRONTEND_URL, voir $LOG_DIR/vite.log"
        else
            args=(run --expose "urlAuth=$BACKEND_URL/auth/signin" --config "baseUrl=$FRONTEND_URL")
            [ -n "$SPEC" ] && args+=(--spec "$SPEC")
            step "e2e cypress" cypress.log npx cypress "${args[@]}"; status=$?
            summary=$(sed 's/\x1b\[[0-9;]*m//g' "$LOG_DIR/cypress.log" | grep -E '(✔|✖)\s+(All specs passed|[0-9]+ of [0-9]+ failed)' | tail -1 | sed 's/^ *//')
            if [ $status = 0 ]; then record "e2e cypress" "OK" "$summary"
            else record "e2e cypress" "ÉCHEC" "$summary, voir $LOG_DIR/cypress.log"; fi
        fi
        [ -n "$VITE_PID" ] && kill -- "-$VITE_PID" 2>/dev/null
    fi
fi

echo
echo "===== Bilan (journaux : $LOG_DIR) ====="
printf '%s\n' "${RESULTS[@]}"
exit $FAILED
