# bookworm (Debian 12) pour avoir ImageMagick 6 : les tests attendent les scores au format IM6 (ex: NCC 0.454007)
FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      git ca-certificates curl ripgrep less procps \
      python3-cram bc imagemagick \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g @anthropic-ai/claude-code

# Utilisateur non-root (l'image node fournit déjà "node", UID 1000)
# Si ton UID sur l'hôte n'est pas 1000, adapte-le pour éviter des problèmes de droits sur les fichiers
ARG UID=1000
RUN if [ "$UID" != "1000" ]; then usermod -u $UID node; fi

USER node
ENV CLAUDE_CONFIG_DIR=/home/node/.claude
RUN mkdir -p /home/node/.claude
WORKDIR /workspace

CMD ["claude"]
