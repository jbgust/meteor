#!/bin/bash
# Affiche en clair les secrets ENC(...) d'un environnement, déchiffrés avec son mot de passe Jasypt.
# Sert à vérifier son trousseau, ou une rotation des secrets (docs/procedure-rotation-secrets.md).
#
# A lancer dans son propre terminal, jamais via Claude ni dans une CI : les secrets s'affichent en clair.
#   ./read-secrets.sh <profil>                       (ci, beta, production…)
#   RESOURCES=<dossier> ./read-secrets.sh <profil>   pour lire une copie
#
# Mot de passe : variable JASYPT_ENCRYPTOR_PASSWORD si elle est définie, sinon demandé au clavier.
# Algorithme et générateur d'IV : ceux du fichier du profil (jasypt.encryptor.*), sinon ceux par défaut de
# jasypt-spring-boot (PBEWITHHMACSHA512ANDAES_256, RandomIvGenerator).
# Le mot de passe est passé en argument à java, donc visible un instant dans ps : ne pas lancer sur un serveur partagé.

cd "$(dirname "$0")" || exit 1
PROFIL="${1:-}"
FICHIER="${RESOURCES:-src/main/resources}/application-$PROFIL.properties"
[ -n "$PROFIL" ] && [ -f "$FICHIER" ] || { echo "usage : $0 <profil> (fichier introuvable : $FICHIER)" >&2; exit 2; }

JAR=~/.m2/repository/org/jasypt/jasypt/1.9.3/jasypt-1.9.3.jar
[ -f "$JAR" ] || { echo "jar Jasypt introuvable : $JAR (lancer ./mvnw dependency:resolve)" >&2; exit 1; }

PASSWORD="${JASYPT_ENCRYPTOR_PASSWORD:-}"
if [ -z "$PASSWORD" ]; then
  read -r -s -p "Mot de passe Jasypt de $PROFIL : " PASSWORD
  echo
fi

config() {
  grep -hE "^jasypt\.encryptor\.$1=" "$FICHIER" | tail -1 | cut -d= -f2- | tr -d '[:space:]'
}
ALGORITHM="$(config algorithm)"
ALGORITHM="${ALGORITHM:-PBEWITHHMACSHA512ANDAES_256}"
IV="$(config iv-generator-classname)"
IV="${IV:-org.jasypt.iv.RandomIvGenerator}"

echo "=== $(basename "$FICHIER") ($ALGORITHM)"
echecs=0
while IFS='=' read -r key value; do
  [ -z "$key" ] && continue
  clair=$(java -cp "$JAR" org.jasypt.intf.cli.JasyptPBEStringDecryptionCLI \
    input="${value:4:-1}" password="$PASSWORD" algorithm="$ALGORITHM" \
    ivGeneratorClassName="$IV" keyObtentionIterations=1000 verbose=false 2>/dev/null)
  if [ -n "$clair" ]; then
    echo "  $key = $clair"
  else
    echo "  $key = <ne se déchiffre pas : mauvais mot de passe ou autre algorithme>"
    echecs=$((echecs + 1))
  fi
done <<< "$(grep -oE '^[^#=]+=ENC\([^)]*\)' "$FICHIER")"

unset PASSWORD
[ "$echecs" -eq 0 ] || { echo; echo "$echecs secret(s) non déchiffré(s)"; exit 1; }
