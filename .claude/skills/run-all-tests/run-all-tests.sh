#!/usr/bin/env bash
# Lance tous les tests de METEOR sans serveur : lint, Vitest, build, puis e2e Cypress sur le build.
# Usage : run-all-tests.sh [--skip-frontend] [--skip-e2e] [--spec <motif cypress>]
# Variables :
#   FRONTEND_URL application déjà lancée à tester avec Cypress (défaut : le build, servi par ce script)
#   E2E_PORT     port du build servi par ce script (défaut 4173 : ne gêne pas start-app, sur 8080)
#   LOG_DIR      dossier des journaux (défaut : un dossier temporaire)
# Code de sortie : 0 si aucune étape n'échoue (une étape SAUTÉE n'est pas un échec, elle est signalée).

set -u
# Le script est dans <dépôt>/.claude/skills/run-all-tests ; front-end/ est à la racine du dépôt.
FRONTEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)/front-end"
FRONTEND_URL="${FRONTEND_URL:-}"
E2E_PORT="${E2E_PORT:-4173}"
LOG_DIR="${LOG_DIR:-$(mktemp -d -t meteor-tests-XXXXXX)}"
mkdir -p "$LOG_DIR"

RUN_FRONTEND=1 RUN_E2E=1 SPEC=""
while [ $# -gt 0 ]; do
    case "$1" in
        --skip-frontend) RUN_FRONTEND=0 ;;
        --skip-e2e) RUN_E2E=0 ;;
        --spec) [ $# -ge 2 ] || { echo "--spec : motif manquant" >&2; exit 2; }; SPEC="$2"; shift ;;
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

BUILD_OK=""
build() { # dist/ est le dossier de build : Vite le vide puis le remplit
    if step "build" build.log npm run build; then BUILD_OK=1; record "build" "OK" ""
    else BUILD_OK=0; record "build" "ÉCHEC" "voir $LOG_DIR/build.log"; fi
}

cd "$FRONTEND_DIR" || exit 1
[ -d node_modules ] || step "npm ci" npm-ci.log npm ci

# ---------- Lint, Vitest, build ----------
if [ "$RUN_FRONTEND" = 1 ]; then
    if step "lint" lint.log npm run lint; then record "lint" "OK" ""
    else record "lint" "ÉCHEC" "voir $LOG_DIR/lint.log"; fi

    step "tests unitaires" vitest.log npm run test-unit; status=$?
    summary=$(sed 's/\x1b\[[0-9;]*m//g; s/^ *//' "$LOG_DIR/vitest.log" | grep -E '^Tests\s' | tail -1)
    if [ $status = 0 ]; then record "tests unitaires" "OK" "$summary"
    else record "tests unitaires" "ÉCHEC" "$summary, voir $LOG_DIR/vitest.log"; fi

    build
fi

# ---------- E2E Cypress (cypress/e2e/IT + cypress/e2e/mock), sur le build ----------
if [ "$RUN_E2E" = 1 ]; then
    PREVIEW_PID=""
    trap '[ -n "$PREVIEW_PID" ] && kill -- "-$PREVIEW_PID" 2>/dev/null' EXIT
    url="${FRONTEND_URL:-http://localhost:$E2E_PORT}"
    if ! npx cypress verify > "$LOG_DIR/cypress-verify.log" 2>&1; then
        record "e2e cypress" "SAUTÉ" "Cypress ne peut pas démarrer (Xvfb ou binaire manquant), voir $LOG_DIR/cypress-verify.log"
    else
        ready=1
        if [ -z "$FRONTEND_URL" ]; then
            # toujours un build à jour : jamais celui d'un lancement précédent
            [ -n "$BUILD_OK" ] || build
            if [ "$BUILD_OK" = 0 ]; then
                record "e2e cypress" "SAUTÉ" "pas de build à tester"; ready=0
            elif reachable "$url"; then
                record "e2e cypress" "ÉCHEC" "port $E2E_PORT déjà pris : changer E2E_PORT"; ready=0
            else
                setsid npx vite preview --port "$E2E_PORT" --strictPort > "$LOG_DIR/preview.log" 2>&1 &
                PREVIEW_PID=$!
                for _ in $(seq 1 30); do reachable "$url" && break; sleep 1; done
            fi
        fi
        if [ $ready = 1 ] && ! reachable "$url"; then
            record "e2e cypress" "ÉCHEC" "application injoignable sur $url, voir $LOG_DIR/preview.log"
        elif [ $ready = 1 ]; then
            args=(run --config "baseUrl=$url")
            [ -n "$SPEC" ] && args+=(--spec "$SPEC")
            step "e2e cypress" cypress.log npx cypress "${args[@]}"; status=$?
            summary=$(sed 's/\x1b\[[0-9;]*m//g' "$LOG_DIR/cypress.log" | grep -E '(✔|✖)\s+(All specs passed|[0-9]+ of [0-9]+ failed)' | tail -1 | sed 's/^ *//')
            if [ $status = 0 ]; then record "e2e cypress" "OK" "$summary"
            else record "e2e cypress" "ÉCHEC" "$summary, voir $LOG_DIR/cypress.log"; fi
        fi
    fi
fi

echo
echo "===== Bilan (journaux : $LOG_DIR) ====="
[ ${#RESULTS[@]} -gt 0 ] && printf '%s\n' "${RESULTS[@]}"
exit $FAILED
