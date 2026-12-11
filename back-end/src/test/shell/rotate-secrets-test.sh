#!/bin/bash
# Test de rotate-secrets.sh sur de fausses copies, avec des mots de passe et des secrets factices.
#   src/test/shell/rotate-secrets-test.sh
# Aucun vrai secret n'est lu : le script tourne sur un dossier temporaire (RESOURCES=...).
set -uo pipefail
unset JASYPT_ENCRYPTOR_PASSWORD   # le test fournit ses propres mots de passe

BACKEND="$(cd "$(dirname "$0")/../../.." && pwd)"
SCRIPT="$BACKEND/rotate-secrets.sh"
JAR=~/.m2/repository/org/jasypt/jasypt/1.9.3/jasypt-1.9.3.jar
ALGO=PBEWITHHMACSHA512ANDAES_256
IV=org.jasypt.iv.RandomIvGenerator
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
echecs=0

chiffrer()   { java -cp "$JAR" org.jasypt.intf.cli.JasyptPBEStringEncryptionCLI input="$1" password="$2" algorithm=$ALGO ivGeneratorClassName=$IV keyObtentionIterations=1000 verbose=false 2>/dev/null; }
dechiffrer() { java -cp "$JAR" org.jasypt.intf.cli.JasyptPBEStringDecryptionCLI input="$1" password="$2" algorithm=$ALGO ivGeneratorClassName=$IV keyObtentionIterations=1000 verbose=false 2>/dev/null; }
valeur()     { grep -E "^$2=" "$T/$1" | sed -E 's/^[^=]+=ENC\((.*)\)$/\1/'; }
verifier()   { if [ "$2" = "$3" ]; then echo "  ok   $1"; else echo "  ÉCHEC $1 : attendu [$3], obtenu [$2]"; echecs=$((echecs + 1)); fi; }

fichier_ci() {
  cat > "$T/application-ci.properties" <<EOF
server.port=8090
spring.datasource.username=meteor_ci_db
spring.datasource.password=ENC($(chiffrer ancien-db ancien-ci))
spring.mail.password=ENC($(chiffrer ancien-mail ancien-ci))
app.jwtSecret=ENC($(chiffrer ancien-jwt ancien-ci))
donately.api.key=ENC($(chiffrer ancien-donately ancien-ci))
stripe.webhook.signing.secret=ENC($(chiffrer ancien-stripe ancien-ci))
EOF
  cp "$T/application-ci.properties" "$T/avant.properties"
}

echo "== Rotation : garder, générer et remplacer"
fichier_ci
# mot de passe actuel, puis pour chaque ENC dans l'ordre du fichier :
# datasource = g (générer), mail = nouvelle valeur (deux fois), jwt = g, donately = Entrée (garder), stripe = Entrée, puis Entrée finale
sortie=$(printf 'ancien-ci\ng\nnouveau-mail\nnouveau-mail\ng\n\n\n\n' | RESOURCES="$T" "$SCRIPT" ci 2>&1); code=$?
verifier "code retour" "$code" 0
nouveau=$(grep -oP "Mot de passe Jasypt de ci : \K\S+" <<< "$sortie")
verifier "nouveau mot de passe Jasypt affiché (40 caractères)" "${#nouveau}" 40
verifier "donately gardé" "$(dechiffrer "$(valeur application-ci.properties donately.api.key)" "$nouveau")" ancien-donately
verifier "stripe gardé" "$(dechiffrer "$(valeur application-ci.properties stripe.webhook.signing.secret)" "$nouveau")" ancien-stripe
verifier "mail remplacé" "$(dechiffrer "$(valeur application-ci.properties spring.mail.password)" "$nouveau")" nouveau-mail
db=$(dechiffrer "$(valeur application-ci.properties spring.datasource.password)" "$nouveau")
verifier "mot de passe MySQL généré (40 caractères)" "${#db}" 40
verifier "ALTER USER affiché avec le mot de passe généré" "$(grep -c "ALTER USER 'meteor_ci_db'@'<host>' IDENTIFIED BY '$db';" <<< "$sortie")" 1
jwt=$(dechiffrer "$(valeur application-ci.properties app.jwtSecret)" "$nouveau")
verifier "jwtSecret généré : 64 octets en base64" "$(base64 -d <<< "$jwt" 2>/dev/null | wc -c)" 64
verifier "l'ancien mot de passe ne lit plus rien" "$(dechiffrer "$(valeur application-ci.properties spring.mail.password)" ancien-ci)" ""
verifier "lignes non secrètes intactes" \
  "$(diff <(sed -E 's/ENC\(.*\)/ENC()/' "$T/avant.properties") <(sed -E 's/ENC\(.*\)/ENC()/' "$T/application-ci.properties") | wc -l)" 0

echo "== Mauvais mot de passe actuel : rien n'est écrit"
fichier_ci
printf 'faux\n' | RESOURCES="$T" "$SCRIPT" ci >/dev/null 2>&1; code=$?
verifier "code retour non nul" "$([ "$code" -ne 0 ] && echo oui)" oui
verifier "fichier inchangé" "$(cmp -s "$T/avant.properties" "$T/application-ci.properties" && echo oui)" oui

echo "== Profil sans fichier ou sans secret"
RESOURCES="$T" "$SCRIPT" inconnu >/dev/null 2>&1; verifier "profil inconnu refusé (code 2)" "$?" 2
echo "server.port=8090" > "$T/application-dev.properties"
RESOURCES="$T" "$SCRIPT" dev >/dev/null 2>&1; verifier "profil sans ENC refusé (code 2)" "$?" 2

echo
[ "$echecs" -eq 0 ] && echo "SUCCÈS" || { echo "$echecs ÉCHEC(S)"; exit 1; }
