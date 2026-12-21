# Image de Claude Code pour METEOR : le front-end, ses tests et les e2e Cypress tournent dans le conteneur, ainsi que
# Java pour la bibliothèque JSRM (../../jsrm) et la régénération des références (front-end/tests/unit/jsrm/reference).
# bookworm (Debian 12) pour avoir ImageMagick 6 : les tests attendent les scores au format IM6 (ex: NCC 0.454007)
# Node 22 : version de front-end/.nvmrc
ARG CYPRESS_VERSION=16.5.0

FROM eclipse-temurin:25-jdk AS jdk
FROM maven:3-eclipse-temurin-25 AS maven

FROM node:22-bookworm-slim
ARG CYPRESS_VERSION

# - outils de base de Claude
# - python3-cram, bc, imagemagick : tests existants
# - xvfb + bibliothèques graphiques : Cypress en headless (https://docs.cypress.io/app/get-started/install-cypress#Linux-Prerequisites)
RUN apt-get update && apt-get install -y --no-install-recommends \
      git ca-certificates curl ripgrep less procps unzip \
      python3-cram bc imagemagick \
      xvfb xauth libgtk-3-0 libgbm1 libnotify4 libnss3 libxss1 libasound2 libxtst6 \
    && rm -rf /var/lib/apt/lists/*

# Java 25 et Maven : bibliothèque JSRM et références des tests de calcul
ENV JAVA_HOME=/opt/java/openjdk \
    MAVEN_HOME=/usr/share/maven
COPY --from=jdk /opt/java/openjdk $JAVA_HOME
COPY --from=maven /usr/share/maven $MAVEN_HOME
RUN ln -s $MAVEN_HOME/bin/mvn /usr/bin/mvn
ENV PATH="$JAVA_HOME/bin:$PATH"

# le cache de compilation de Node, créé par root dans /tmp, ne doit pas rester dans l'image
RUN npm install -g @anthropic-ai/claude-code && rm -rf /tmp/node-compile-cache

# Utilisateur non-root (l'image node fournit déjà "node", UID 1000)
# Si ton UID sur l'hôte n'est pas 1000, adapte-le pour éviter des problèmes de droits sur les fichiers
ARG UID=1000
RUN if [ "$UID" != "1000" ]; then usermod -u $UID node; fi

USER node
ENV CLAUDE_CONFIG_DIR=/home/node/.claude
RUN mkdir -p /home/node/.claude /home/node/.m2 /home/node/.cache/Cypress

# Binaire Cypress de la version de front-end/package.json, dans le cache de l'utilisateur
# (après une montée de version de Cypress : npx cypress install, ou rebuild avec --build-arg CYPRESS_VERSION=...)
RUN mkdir /tmp/cypress-install && cd /tmp/cypress-install \
    && npx --yes cypress@${CYPRESS_VERSION} install \
    && cd / && rm -rf /tmp/cypress-install /home/node/.npm/_npx

WORKDIR /workspace

CMD ["claude"]
