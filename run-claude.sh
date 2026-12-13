#!/usr/bin/env bash
# Lance Claude Code dans son conteneur (docker-claude-code/), avec la base MySQL de dev.
#   ./run-claude.sh                 session interactive
#   ./run-claude.sh --resume        les arguments sont passés à claude
#   ./run-claude.sh --build [...]   reconstruit l'image avant (après un changement du Dockerfile)
# Le conteneur est supprimé à la sortie ; la config Claude, le dépôt Maven, le cache Cypress
# et la base restent dans les volumes Docker. Le service mysql reste démarré
# (l'arrêter : docker compose -f docker-claude-code/docker-compose.yml down).
set -euo pipefail

cd "$(dirname "$0")/docker-claude-code"

build=()
if [[ "${1:-}" == "--build" ]]; then
  build=(--build)
  shift
fi

exec docker compose run --rm ${build[@]+"${build[@]}"} claude-meteor claude "$@"
