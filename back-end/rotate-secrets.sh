#!/bin/bash
# Rotation des secrets d'un environnement : nouveau mot de passe Jasypt, et pour chaque secret ENC(...) du profil,
# au choix garder la valeur, en générer une nouvelle ou en saisir une. Voir docs/procedure-rotation-secrets.md.
# Pour changer un seul secret sans changer le mot de passe Jasypt : ./update-secret.sh.
#
# A lancer dans son propre terminal, jamais via Claude ni dans une CI : des secrets s'affichent en clair.
#   ./rotate-secrets.sh <profil>                   réécrit src/main/resources/application-<profil>.properties
#   RESOURCES=<dossier> ./rotate-secrets.sh <profil>   pour un essai sur une copie
# Test : src/test/shell/rotate-secrets-test.sh
#
# Le script demande le mot de passe Jasypt actuel du profil et relit tous ses secrets avec lui (algorithme du fichier,
# jasypt.encryptor.*, sinon PBEWITHHMACSHA512ANDAES_256). Puis, pour chaque secret, sans rien afficher :
#   Entrée        garder la valeur actuelle
#   g             générer (jwtSecret : 64 octets en base64, HS512 ; autres : 40 caractères alphanumériques)
#   autre chose   nouvelle valeur, demandée une seconde fois pour confirmation
# Tout est rechiffré en PBEWITHHMACSHA512ANDAES_256 avec un nouveau mot de passe Jasypt, relu pour vérification, et le
# fichier n'est écrit que si tout est bon. Rien n'est committé.
set -euo pipefail

cd "$(dirname "$0")"
source ./jasypt-common.sh
PROFIL="${1:-}"
DIR="${RESOURCES:-src/main/resources}"
FICHIER="application-$PROFIL.properties"

[ -n "$PROFIL" ] && [ -f "$DIR/$FICHIER" ] || { echo "usage : $0 <profil> (fichier introuvable : $DIR/$FICHIER)" >&2; exit 2; }
CLES=$(cles_chiffrees)
[ -n "$CLES" ] || { echo "$FICHIER ne contient aucun secret ENC(...)" >&2; exit 2; }
verifier_jar
lire_algorithme_actuel

echo "== Rotation de $PROFIL : $(wc -l <<< "$CLES") secrets dans $FICHIER"
read -r -s -p "Mot de passe Jasypt actuel de $PROFIL : " ANCIEN; echo

# relit tout avant de demander quoi que ce soit : un mauvais mot de passe arrête le script sans rien écrire
declare -A ACTUEL
for cle in $CLES; do
  ACTUEL[$cle]=$(cli Decryption "$(chiffre_actuel "$cle")" "$ANCIEN" "$ANCIEN_ALGO" "$ANCIEN_IV")
  [ -n "${ACTUEL[$cle]}" ] || { echo "le mot de passe actuel ne déchiffre pas $cle : rien n'est modifié" >&2; exit 1; }
done

echo "Pour chaque secret : Entrée = garder, g = générer, sinon la nouvelle valeur (rien ne s'affiche)."
NOUVEAU=$(mot_de_passe)
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
sed -E '/^jasypt\.encryptor\.(algorithm|iv-generator-classname)=/d' "$DIR/$FICHIER" > "$WORK/$FICHIER"
declare -A CHANGE
for cle in $CLES; do
  valeur=$(saisir_valeur "$cle" garder-ok)
  if [ -z "$valeur" ]; then valeur="${ACTUEL[$cle]}"; else CHANGE[$cle]=changé; fi
  enc=$(chiffrer_verifie "$valeur" "$NOUVEAU") || { echo "échec du chiffrement de $cle : rien n'est modifié" >&2; exit 1; }
  remplacer "$WORK/$FICHIER" "$cle" "$enc"
  if [ "$cle" = spring.datasource.password ] && [ -n "${CHANGE[$cle]:-}" ]; then DB="$valeur"; fi
done
valeur=""

cp "$WORK/$FICHIER" "$DIR/$FICHIER"
echo
echo "$DIR/$FICHIER réécrit. Vérifie avec git diff : uniquement des ENC(...)."
for cle in $CLES; do echo "  $cle : ${CHANGE[$cle]:-gardé}"; done
echo
echo "== A ranger dans le trousseau MAINTENANT (l'écran sera effacé ensuite)"
echo "  Mot de passe Jasypt de $PROFIL : $NOUVEAU"
if [ -n "${DB:-}" ]; then afficher_alter_user "$DB"; fi
echo
echo "Puis : JASYPT_ENCRYPTOR_PASSWORD du service, systemctl daemon-reload, déploiement (procédure, phase B ou C)."
for cle in "${!CHANGE[@]}"; do rappel "$cle"; done
read -r -p "Entrée une fois rangés pour effacer l'écran… " _
clear 2>/dev/null || printf '\033c'
unset ANCIEN NOUVEAU ACTUEL DB
echo "Terminé pour $PROFIL."
