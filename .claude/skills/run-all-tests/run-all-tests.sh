#!/usr/bin/env bash
# Lance tous les tests de METEOR : backend (JUnit), frontend (lint, unitaires, build) et e2e Cypress.
# Usage : run-all-tests.sh [--skip-backend] [--skip-frontend] [--skip-e2e] [--spec <motif cypress>]
# Variables :
#   FRONTEND_URL frontend testé par Cypress (défaut http://localhost:8080, baseUrl de cypress.config.js)
#   BACKEND_DIR  dossier du backend (défaut : back-end/ du monorepo)
#   LOG_DIR      dossier des journaux (défaut : un dossier temporaire)
# Code de sortie : 0 si aucune étape n'échoue (une étape SAUTÉE n'est pas un échec, elle est signalée).

set -u
# Le script est dans <monorepo>/.claude/skills/run-all-tests ; front-end/ et back-end/ sont à la racine du monorepo.
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
FRONTEND_DIR="$REPO_DIR/front-end"
BACKEND_DIR="${BACKEND_DIR:-$REPO_DIR/back-end}"
# Vite relaie /api vers ce backend local (vite.config.js), comme CloudFront vers la Lambda
BACKEND_URL=http://localhost:8090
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

# ---------- Backend : tests JUnit (surefire) et jar de la Lambda ----------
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
        if [ $status = 0 ]; then record "backend tests" "OK" "$counts"
        else record "backend tests" "ÉCHEC" "$counts, voir $LOG_DIR/backend.log"; fi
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

    # dist/ est le dossier de build : Vite le vide puis le remplit
    if step "frontend build" build.log npx vite build; then
        record "frontend build" "OK" ""
    else record "frontend build" "ÉCHEC" "voir $LOG_DIR/build.log"; fi
fi

# ---------- E2E Cypress (cypress/e2e/IT + cypress/e2e/mock) ----------
if [ "$RUN_E2E" = 1 ]; then
    cd "$FRONTEND_DIR"
    VITE_PID=""
    BACK_PID=""
    if ! reachable "$BACKEND_URL/api/health"; then
        jar="$BACKEND_DIR/target/RocketMotorDesign-lambda.jar"
        [ -f "$jar" ] || (cd "$BACKEND_DIR" && ./mvnw -B -q package -DskipTests > "$LOG_DIR/backend-build.log" 2>&1)
        if [ -f "$jar" ]; then
            echo ">>> démarrage du backend local ($BACKEND_URL)"
            COMPUTATION_RESPONSE_LIMIT_SIZE=4 setsid java -cp "$jar" com.rocketmotordesign.local.LocalServer > "$LOG_DIR/backend-local.log" 2>&1 &
            BACK_PID=$!
            for _ in $(seq 1 30); do reachable "$BACKEND_URL/api/health" && break; sleep 1; done
        fi
    fi
    if ! reachable "$BACKEND_URL/api/health"; then
        record "e2e cypress" "ÉCHEC" "backend local injoignable sur $BACKEND_URL, voir $LOG_DIR/backend-local.log"
    elif ! npx cypress verify > "$LOG_DIR/cypress-verify.log" 2>&1; then
        record "e2e cypress" "SAUTÉ" "Cypress ne peut pas démarrer (Xvfb ou binaire manquant), voir $LOG_DIR/cypress-verify.log"
    else
        if ! reachable "$FRONTEND_URL"; then
            port="${FRONTEND_URL##*:}"
            echo ">>> démarrage de Vite sur le port $port (proxy /api vers $BACKEND_URL)"
            setsid npx vite --port "$port" --strictPort \
                > "$LOG_DIR/vite.log" 2>&1 &
            VITE_PID=$!
            for _ in $(seq 1 60); do reachable "$FRONTEND_URL" && break; sleep 1; done
        fi
        if ! reachable "$FRONTEND_URL"; then
            record "e2e cypress" "ÉCHEC" "frontend injoignable sur $FRONTEND_URL, voir $LOG_DIR/vite.log"
        else
            args=(run --config "baseUrl=$FRONTEND_URL")
            [ -n "$SPEC" ] && args+=(--spec "$SPEC")
            step "e2e cypress" cypress.log npx cypress "${args[@]}"; status=$?
            summary=$(sed 's/\x1b\[[0-9;]*m//g' "$LOG_DIR/cypress.log" | grep -E '(✔|✖)\s+(All specs passed|[0-9]+ of [0-9]+ failed)' | tail -1 | sed 's/^ *//')
            if [ $status = 0 ]; then record "e2e cypress" "OK" "$summary"
            else record "e2e cypress" "ÉCHEC" "$summary, voir $LOG_DIR/cypress.log"; fi
        fi
        [ -n "$VITE_PID" ] && kill -- "-$VITE_PID" 2>/dev/null
    fi
    [ -n "$BACK_PID" ] && kill -- "-$BACK_PID" 2>/dev/null
fi

echo
echo "===== Bilan (journaux : $LOG_DIR) ====="
printf '%s\n' "${RESULTS[@]}"
exit $FAILED
