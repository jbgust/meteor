#!/usr/bin/env bash
# Lance Claude Code dans son conteneur (docker-claude-code/).
#   ./run-claude.sh                 session interactive
#   ./run-claude.sh --resume        les arguments sont passés à claude
#   ./run-claude.sh --build [...]   reconstruit l'image avant (après un changement du Dockerfile)
# Le conteneur est supprimé à la sortie ; la config Claude, le dépôt Maven et le cache Cypress
# restent dans les volumes Docker.
set -euo pipefail

cd "$(dirname "$0")/docker-claude-code"

build=()
if [[ "${1:-}" == "--build" ]]; then
  build=(--build)
  shift
fi

exec docker compose run --rm ${build[@]+"${build[@]}"} claude-meteor claude "$@"
