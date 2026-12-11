#!/bin/bash
# Fonctions communes à rotate-secrets.sh et update-secret.sh (chargé avec source, ne se lance pas seul).
# Attend DIR (dossier des properties) et FICHIER (application-<profil>.properties).

JAR=~/.m2/repository/org/jasypt/jasypt/1.9.3/jasypt-1.9.3.jar
NOUVEL_ALGO=PBEWITHHMACSHA512ANDAES_256
NOUVEL_IV=org.jasypt.iv.RandomIvGenerator

verifier_jar() {
  [ -f "$JAR" ] || { echo "jar Jasypt introuvable : $JAR (lancer ./mvnw dependency:resolve)" >&2; exit 1; }
}

# $1 = Encryption|Decryption, $2 = valeur, $3 = mot de passe, $4 = algorithme, $5 = générateur d'IV
cli() {
  java -cp "$JAR" "org.jasypt.intf.cli.JasyptPBEString$1CLI" input="$2" password="$3" algorithm="$4" \
    ivGeneratorClassName="$5" keyObtentionIterations=1000 verbose=false 2>/dev/null
}

# réglage jasypt.encryptor.$1 du fichier, vide s'il n'y en a pas
config() { { grep -hE "^jasypt\.encryptor\.$1=" "$DIR/$FICHIER" || true; } | tail -1 | cut -d= -f2- | tr -d '[:space:]'; }

# algorithme et IV actuels du fichier : ceux de jasypt.encryptor.*, sinon les défauts de jasypt-spring-boot
lire_algorithme_actuel() {
  ANCIEN_ALGO="$(config algorithm)"; ANCIEN_ALGO="${ANCIEN_ALGO:-$NOUVEL_ALGO}"
  ANCIEN_IV="$(config iv-generator-classname)"; ANCIEN_IV="${ANCIEN_IV:-$NOUVEL_IV}"
}

cles_chiffrees() { { grep -oE '^[^#=]+=ENC\(' "$DIR/$FICHIER" || true; } | sed 's/=ENC($//'; }
chiffre_actuel() { grep -E "^$1=ENC\(" "$DIR/$FICHIER" | head -1 | sed -E 's/^[^=]+=ENC\((.*)\)$/\1/'; }

mot_de_passe() { openssl rand -base64 48 | tr -d '\n/+=' | cut -c1-40; }
# $1 = clé : jwtSecret en 64 octets base64 (HS512), le reste en 40 caractères alphanumériques
generer() { if [ "$1" = app.jwtSecret ]; then openssl rand -base64 64 | tr -d '\n'; else mot_de_passe; fi; }

# $1 = valeur, $2 = mot de passe : chiffre avec le nouvel algorithme et vérifie la relecture
chiffrer_verifie() {
  local enc
  enc=$(cli Encryption "$1" "$2" "$NOUVEL_ALGO" "$NOUVEL_IV")
  [ -n "$enc" ] && [ "$(cli Decryption "$enc" "$2" "$NOUVEL_ALGO" "$NOUVEL_IV")" = "$1" ] || return 1
  printf '%s' "$enc"
}

# $1 = fichier où remplacer, $2 = clé, $3 = valeur chiffrée
remplacer() { sed -i -E "s|^$2=ENC\(.*\)$|$2=ENC($3)|" "$1"; }

# $1 = clé ; lit sans afficher : Entrée (si $2 = garder-ok) = vide, g = générée, sinon saisie confirmée
saisir_valeur() {
  local saisie confirmation
  while true; do
    read -r -s -p "  $1 : " saisie; echo >&2
    case "$saisie" in
      "") [ "${2:-}" = garder-ok ] && { printf ''; return; }
          echo "    une valeur est nécessaire (g pour générer)" >&2; return 1 ;;
      g) generer "$1"; return ;;
      *) read -r -s -p "  $1 (encore) : " confirmation; echo >&2
         [ "$saisie" = "$confirmation" ] && { printf '%s' "$saisie"; return; }
         echo "    différent, recommence" >&2 ;;
    esac
  done
}

# $1 = mot de passe MySQL changé : affiche l'ALTER USER à passer sur le serveur
afficher_alter_user() {
  local utilisateur
  utilisateur=$(grep -E '^spring\.datasource\.username=' "$DIR/$FICHIER" | cut -d= -f2-)
  echo "  MySQL $utilisateur : $1"
  echo "  Sur le serveur (mysql -u root -p), pour chaque host de SELECT user, host FROM mysql.user :"
  echo "    ALTER USER '$utilisateur'@'<host>' IDENTIFIED BY '$1';"
}

# $1 = clé changée : ce qu'il faut faire ailleurs
rappel() {
  case "$1" in
    app.jwtSecret) echo "Nouveau jwtSecret : tous les utilisateurs seront déconnectés." ;;
    spring.mail.password) echo "Nouveau mot de passe mail : l'appliquer aussi dans OVH et dans EMAIL_PASSWORD (daemon-reload, redémarrage)." ;;
  esac
}
