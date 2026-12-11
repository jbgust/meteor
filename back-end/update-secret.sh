#!/bin/bash
# Met à jour UN secret ENC(...) d'un profil, en gardant son mot de passe Jasypt : rien à changer dans le service.
# Voir docs/procedure-rotation-secrets.md.
#
# A lancer dans son propre terminal, jamais via Claude ni dans une CI : des secrets peuvent s'afficher en clair.
#   ./update-secret.sh <profil> <clé>                    ex. ./update-secret.sh production spring.mail.password
#   RESOURCES=<dossier> ./update-secret.sh <profil> <clé>   pour un essai sur une copie
# Test : src/test/shell/update-secret-test.sh
#
# Mot de passe Jasypt : variable JASYPT_ENCRYPTOR_PASSWORD si elle est définie, sinon demandé au clavier. Il doit
# déchiffrer tous les secrets du profil : la nouvelle valeur est ainsi chiffrée avec le mot de passe du service.
# Nouvelle valeur, sans rien afficher : g = générer, sinon la saisir (deux fois). Le fichier n'est écrit que si tout
# est bon. Rien n'est committé.
set -euo pipefail

cd "$(dirname "$0")"
source ./jasypt-common.sh
PROFIL="${1:-}"
CLE="${2:-}"
DIR="${RESOURCES:-src/main/resources}"
FICHIER="application-$PROFIL.properties"

[ -n "$PROFIL" ] && [ -n "$CLE" ] && [ -f "$DIR/$FICHIER" ] \
  || { echo "usage : $0 <profil> <clé> (fichier introuvable : $DIR/$FICHIER)" >&2; exit 2; }
grep -qE "^$CLE=ENC\(" "$DIR/$FICHIER" || { echo "$FICHIER n'a pas de secret $CLE=ENC(...)" >&2; exit 2; }
verifier_jar
lire_algorithme_actuel
[ "$ANCIEN_ALGO" = "$NOUVEL_ALGO" ] && [ "$ANCIEN_IV" = "$NOUVEL_IV" ] \
  || { echo "$FICHIER utilise encore $ANCIEN_ALGO : faire d'abord ./rotate-secrets.sh $PROFIL" >&2; exit 1; }

MDP="${JASYPT_ENCRYPTOR_PASSWORD:-}"
[ -n "$MDP" ] || { read -r -s -p "Mot de passe Jasypt de $PROFIL : " MDP; echo; }
for cle in $(cles_chiffrees); do
  [ -n "$(cli Decryption "$(chiffre_actuel "$cle")" "$MDP" "$ANCIEN_ALGO" "$ANCIEN_IV")" ] \
    || { echo "ce mot de passe ne déchiffre pas $cle : rien n'est modifié" >&2; exit 1; }
done

echo "Nouvelle valeur de $CLE : g = générer, sinon la saisir (rien ne s'affiche)."
VALEUR=$(saisir_valeur "$CLE")
ENC=$(chiffrer_verifie "$VALEUR" "$MDP") || { echo "échec du chiffrement : rien n'est modifié" >&2; exit 1; }

WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
cp "$DIR/$FICHIER" "$WORK/$FICHIER"
remplacer "$WORK/$FICHIER" "$CLE" "$ENC"
cp "$WORK/$FICHIER" "$DIR/$FICHIER"

echo
echo "$DIR/$FICHIER : $CLE mis à jour, même mot de passe Jasypt. Vérifie avec git diff : une seule ligne ENC(...)."
if [ "$CLE" = spring.datasource.password ]; then
  echo
  echo "== A ranger dans le trousseau, puis à appliquer sur le serveur"
  afficher_alter_user "$VALEUR"
fi
rappel "$CLE"
echo "Puis : commit, push, déploiement."
unset MDP VALEUR
