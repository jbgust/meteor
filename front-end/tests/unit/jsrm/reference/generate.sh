#!/usr/bin/env bash
# Régénère jsrm-reference.json et jsrm-grain-reference.json avec la lib Java JSRM (Java 21+ requis, jars téléchargés depuis Maven Central).
# À relancer après un changement de version de JSRM ou des cas de GenerateJsrmReference.java.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
JSRM_VERSION="${JSRM_VERSION:-4.0}"
LIB_DIR="$(mktemp -d)"
trap 'rm -rf "$LIB_DIR"' EXIT

MAVEN=https://repo1.maven.org/maven2
curl -sfL -o "$LIB_DIR/jsrm.jar" "$MAVEN/com/github/jbgust/Java-Solid-Rocket-Motor/$JSRM_VERSION/Java-Solid-Rocket-Motor-$JSRM_VERSION.jar"
curl -sfL -o "$LIB_DIR/exp4j.jar" "$MAVEN/net/objecthunter/exp4j/0.4.8/exp4j-0.4.8.jar"
curl -sfL -o "$LIB_DIR/guava.jar" "$MAVEN/com/google/guava/guava/32.1.3-jre/guava-32.1.3-jre.jar"

java -cp "$LIB_DIR/jsrm.jar:$LIB_DIR/exp4j.jar:$LIB_DIR/guava.jar" \
    "$HERE/GenerateJsrmReference.java" "$HERE"
