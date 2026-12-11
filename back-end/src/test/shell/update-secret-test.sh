#!/bin/bash
# Test de update-secret.sh sur de fausses copies, avec des mots de passe et des secrets factices.
#   src/test/shell/update-secret-test.sh
# Aucun vrai secret n'est lu : le script tourne sur un dossier temporaire (RESOURCES=...).
set -uo pipefail
unset JASYPT_ENCRYPTOR_PASSWORD   # le test fournit ses propres mots de passe

BACKEND="$(cd "$(dirname "$0")/../../.." && pwd)"
SCRIPT="$BACKEND/update-secret.sh"
JAR=~/.m2/repository/org/jasypt/jasypt/1.9.3/jasypt-1.9.3.jar
ALGO=PBEWITHHMACSHA512ANDAES_256
IV=org.jasypt.iv.RandomIvGenerator
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
echecs=0

chiffrer()   { java -cp "$JAR" org.jasypt.intf.cli.JasyptPBEStringEncryptionCLI input="$1" password="$2" algorithm=$ALGO ivGeneratorClassName=$IV keyObtentionIterations=1000 verbose=false 2>/dev/null; }
dechiffrer() { java -cp "$JAR" org.jasypt.intf.cli.JasyptPBEStringDecryptionCLI input="$1" password="$2" algorithm=$ALGO ivGeneratorClassName=$IV keyObtentionIterations=1000 verbose=false 2>/dev/null; }
valeur()     { grep -E "^$1=" "$T/application-production.properties" | sed -E 's/^[^=]+=ENC\((.*)\)$/\1/'; }
verifier()   { if [ "$2" = "$3" ]; then echo "  ok   $1"; else echo "  ÉCHEC $1 : attendu [$3], obtenu [$2]"; echecs=$((echecs + 1)); fi; }

fichier() {
  cat > "$T/application-production.properties" <<EOF
server.port=8090
spring.datasource.username=meteor_prod_db
spring.datasource.password=ENC($(chiffrer ancien-db mdp-prod))
spring.mail.password=ENC($(chiffrer ancien-mail mdp-prod))
app.jwtSecret=ENC($(chiffrer ancien-jwt mdp-prod))
EOF
  cp "$T/application-production.properties" "$T/avant.properties"
}
sans_cle() { grep -vE "^$1=" "$2"; }

echo "== Nouvelle valeur saisie, mot de passe Jasypt gardé"
fichier
sortie=$(printf 'mdp-prod\nnouveau-mail\nnouveau-mail\n' | RESOURCES="$T" "$SCRIPT" production spring.mail.password 2>&1); code=$?
verifier "code retour" "$code" 0
verifier "nouvelle valeur lisible avec le mot de passe actuel" "$(dechiffrer "$(valeur spring.mail.password)" mdp-prod)" nouveau-mail
verifier "autres lignes strictement identiques" \
  "$(diff <(sans_cle spring.mail.password "$T/avant.properties") <(sans_cle spring.mail.password "$T/application-production.properties") | wc -l)" 0
verifier "rappel OVH et EMAIL_PASSWORD" "$(grep -c "OVH" <<< "$sortie")" 1
verifier "aucun nouveau mot de passe Jasypt" "$(grep -ci "nouveau mot de passe Jasypt" <<< "$sortie")" 0

echo "== Valeur générée"
fichier
sortie=$(printf 'mdp-prod\ng\n' | RESOURCES="$T" "$SCRIPT" production spring.datasource.password 2>&1); code=$?
verifier "code retour" "$code" 0
db=$(dechiffrer "$(valeur spring.datasource.password)" mdp-prod)
verifier "mot de passe MySQL généré (40 caractères)" "${#db}" 40
verifier "ALTER USER affiché" "$(grep -c "ALTER USER 'meteor_prod_db'@'<host>' IDENTIFIED BY '$db';" <<< "$sortie")" 1

echo "== Mot de passe Jasypt lu dans l'environnement"
fichier
printf 'g\n' | JASYPT_ENCRYPTOR_PASSWORD=mdp-prod RESOURCES="$T" "$SCRIPT" production app.jwtSecret >/dev/null 2>&1
verifier "jwtSecret généré : 64 octets" "$(base64 -d <<< "$(dechiffrer "$(valeur app.jwtSecret)" mdp-prod)" 2>/dev/null | wc -c)" 64

echo "== Refus sans rien écrire"
fichier
printf 'faux\nx\nx\n' | RESOURCES="$T" "$SCRIPT" production spring.mail.password >/dev/null 2>&1; code=$?
verifier "mauvais mot de passe : code non nul" "$([ "$code" -ne 0 ] && echo oui)" oui
verifier "mauvais mot de passe : fichier inchangé" "$(cmp -s "$T/avant.properties" "$T/application-production.properties" && echo oui)" oui
printf 'mdp-prod\nx\nx\n' | RESOURCES="$T" "$SCRIPT" production cle.inconnue >/dev/null 2>&1
verifier "clé absente refusée (code 2)" "$?" 2
verifier "clé absente : fichier inchangé" "$(cmp -s "$T/avant.properties" "$T/application-production.properties" && echo oui)" oui
printf 'mdp-prod\n\n' | RESOURCES="$T" "$SCRIPT" production spring.mail.password >/dev/null 2>&1; code=$?
verifier "valeur vide refusée" "$([ "$code" -ne 0 ] && echo oui)" oui
verifier "valeur vide : fichier inchangé" "$(cmp -s "$T/avant.properties" "$T/application-production.properties" && echo oui)" oui
RESOURCES="$T" "$SCRIPT" inconnu spring.mail.password >/dev/null 2>&1
verifier "profil inconnu refusé (code 2)" "$?" 2

echo
[ "$echecs" -eq 0 ] && echo "SUCCÈS" || { echo "$echecs ÉCHEC(S)"; exit 1; }
