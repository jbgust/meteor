# Procédure : changer tous les secrets après la fuite du mot de passe Jasypt

Le mot de passe Jasypt a été committé en clair dans `application-dev.properties` entre `00825a3` (2021-10-11)
et `59d3938` (2023-05-27), puis poussé sur GitHub. Avec lui, toute valeur `ENC(...)` chiffrée par ce mot de passe
est lisible. Réécrire l'historique git ne suffit pas : les clones et forks existent déjà. **Il faut changer chaque
secret à la source, puis tout rechiffrer avec un nouveau mot de passe Jasypt.**

On en profite pour quitter `PBEWithMD5AndDES` sans IV, un algorithme faible, au profit du défaut de
jasypt-spring-boot 4 : `PBEWITHHMACSHA512ANDAES_256` avec un IV aléatoire.

> Ne jamais coller un secret en clair dans un fichier suivi par git, dans un ticket ou dans une conversation avec Claude.
> Les commandes ci-dessous lisent les secrets avec `read -s` : ils ne s'affichent pas et ne vont pas dans l'historique du shell.

---

## 0. Inventaire

| Secret | Où il est utilisé | Fichiers à mettre à jour | Où le changer |
|---|---|---|---|
| Mot de passe Jasypt | déchiffrement au démarrage | serveur (variable `JASYPT_ENCRYPTOR_PASSWORD` des services), `.env` local | nouveau mot de passe généré |
| `spring.datasource.password` prod (`meteor_prod_db`) | base `meteor_prod` | `application-prod.properties` | MySQL du serveur |
| `spring.datasource.password` beta **et** ci (`meteor_ci_db`, **même utilisateur pour les deux**) | bases `meteor_beta` et `meteor_ci` | `application-beta.properties`, `application-ci.properties` | MySQL du serveur |
| `spring.mail.password` (`postmaster.meteor@open-sky.fr`, même compte pour prod, beta et ci) | envoi des mails | `application-prod/beta/ci.properties` + variable `EMAIL_PASSWORD` du serveur (appender `EMAIL` de `logback-spring.xml`) | OVH Manager |
| `app.jwtSecret` prod, beta, ci | signature des jetons de connexion | `application-prod/beta/ci.properties` | nouveau secret généré |
| `stripe.webhook.signing.secret` | vérification des webhooks Stripe | `application-prod.properties` et `application.properties` | tableau de bord Stripe |
| `donately.api.key` | lecture des dons | `application.properties` | tableau de bord Donately |
| `donately.account.id` | pas un secret | `application.properties` (à rechiffrer à cause du changement d'algorithme, ou à passer en clair) | rien à changer |

Hors du dépôt, sur le serveur, il faut aussi vérifier tout ce qui contient un de ces mots de passe :

```bash
# sur ssh.open-sky.fr, en root
systemctl cat meteor meteor-beta meteor-ci 2>/dev/null | grep -nE 'JASYPT|EMAIL_PASSWORD|EnvironmentFile'
grep -rlE 'JASYPT_ENCRYPTOR_PASSWORD|EMAIL_PASSWORD|meteor_prod_db|meteor_ci_db' \
  /etc/systemd /etc/default /home/meteor* /root/scripts /root/*.sh 2>/dev/null
```

En particulier `/root/scripts/backup-bdd-meteor.sh` et `/root/bckpConfigMeteor.sh`, lancés par cron à 23 h : s'ils se
connectent à MySQL avec `meteor_prod_db`, ils casseront au prochain passage si on ne les met pas à jour. Note la liste
des fichiers trouvés : ce sont ceux à modifier aux étapes 3 et 4.

---

## 1. Préparer les nouveaux secrets (sur ton poste)

Range chaque nouvelle valeur dans le trousseau **avant** de l'utiliser.

```bash
# nouveau mot de passe Jasypt
openssl rand -base64 48 | tr -d '\n'; echo

# nouveaux jwtSecret : un par environnement
# JwtUtils signe en HS512 avec jjwt 0.11 : la chaîne est décodée en base64, il faut au moins 64 octets
for env in prod beta ci; do echo "$env : $(openssl rand -base64 64 | tr -d '\n')"; done

# nouveaux mots de passe MySQL : prod et ci (ce dernier sert aussi à la beta)
openssl rand -base64 32 | tr -d '\n/+='; echo
```

Pour le mot de passe OVH, Stripe et Donately, le nouveau secret est donné par le service lui-même (étape 3).

---

## 2. Rechiffrer avec le nouveau mot de passe et le nouvel algorithme

### 2.1 Changer l'algorithme

Dans `src/main/resources/application.properties`, supprimer ces deux lignes. Le starter 4.0.4 utilisera alors ses
valeurs par défaut, `PBEWITHHMACSHA512ANDAES_256` et `RandomIvGenerator` :

```properties
jasypt.encryptor.algorithm=PBEWithMD5AndDES
jasypt.encryptor.iv-generator-classname=org.jasypt.iv.NoIvGenerator
```

Les **anciennes** valeurs `ENC(...)` ne se déchiffrent plus avec cette config. Il faut donc remplacer **toutes** les
valeurs de l'inventaire, même celles qui ne changent pas, comme `donately.account.id`.

### 2.2 Chiffrer une valeur

`jasypt-maven-plugin` 3.0.5 est déjà dans le `pom.xml`. Ses valeurs par défaut sont les mêmes que celles du starter :

```bash
cd rocket-motor-design
read -r -s -p "Nouveau mot de passe Jasypt : " JASYPT_NEW; echo

chiffre() {
  local valeur
  read -r -s -p "Valeur en clair pour $1 : " valeur; echo
  # pas de -q : le plugin écrit le résultat en log INFO
  ./mvnw jasypt:encrypt-value -Djasypt.encryptor.password="$JASYPT_NEW" -Djasypt.plugin.value="$valeur" \
    | grep -o 'ENC(.*)' | sed "s/^/$1=/"
}

chiffre app.jwtSecret        # à répéter pour chaque clé de l'inventaire et chaque environnement
```

Remplace chaque ligne dans le bon fichier properties. Avec un IV aléatoire, deux chiffrements de la même valeur donnent
deux `ENC(...)` différents : c'est normal, par exemple pour le mot de passe mail commun aux trois environnements.

### 2.3 Vérifier avant de committer

```bash
# relit chaque valeur avec le nouveau mot de passe : aucune erreur ne doit apparaître
for f in src/main/resources/application*.properties; do
  grep -oE '^[^#=]+=ENC\([^)]*\)' "$f" | while IFS='=' read -r key value; do
    ./mvnw -q jasypt:decrypt-value -Djasypt.encryptor.password="$JASYPT_NEW" -Djasypt.plugin.value="${value:4:-1}" \
      >/dev/null 2>&1 && echo "OK     $(basename "$f") $key" || echo "ERREUR $(basename "$f") $key"
  done
done

# l'ancien mot de passe ne doit plus rien déchiffrer (partie 1 du script)
./check-jasypt-leak.sh

./mvnw verify   # les tests utilisent src/test/resources, sans ENC : ils doivent rester verts
```

Le **commit** ne doit contenir que des valeurs `ENC(...)` et la suppression des deux lignes `jasypt.encryptor.*`.
Vérifie avec `git diff` qu'aucune valeur en clair ne s'y trouve. **Ne pousse pas encore** : le déploiement CircleCI
partirait avant que le serveur connaisse le nouveau mot de passe Jasypt.

---

## 3. Changer les secrets à la source

Fais-le juste avant le déploiement de l'étape 4. Entre les deux, l'application tourne encore avec les anciennes valeurs.

### 3.1 MySQL (sur le serveur)

```sql
-- mysql -u root -p
SELECT user, host FROM mysql.user WHERE user IN ('meteor_prod_db', 'meteor_ci_db');
-- pour chaque couple user/host trouvé :
ALTER USER 'meteor_ci_db'@'localhost' IDENTIFIED BY '<nouveau mot de passe ci>';
ALTER USER 'meteor_prod_db'@'localhost' IDENTIFIED BY '<nouveau mot de passe prod>';
```

La beta et la ci tombent dès l'`ALTER USER` sur `meteor_ci_db`, jusqu'au redémarrage avec le nouveau jar. Pour la
prod, enchaîne avec l'étape 4 sans attendre. Les connexions déjà ouvertes du pool tiennent un moment, les nouvelles
échouent.

### 3.2 Mot de passe mail OVH

OVH Manager → Web Cloud → Emails → `open-sky.fr` → `postmaster.meteor` → Changer le mot de passe.
Mets aussi à jour `EMAIL_PASSWORD` sur le serveur (là où l'a trouvé la recherche de l'étape 0), et tout client mail
qui utilise ce compte.

### 3.3 Stripe

Tableau de bord Stripe → Développeurs → Webhooks → l'endpoint de METEOR → « Renouveler la clé secrète » (roll secret).
Choisis une expiration de l'ancienne clé, par exemple 1 h : les webhooks restent valides pendant le déploiement.
Le nouveau `whsec_...` va dans `application-prod.properties`. `application.properties` contient aussi un
`stripe.webhook.signing.secret` : mets-y la même valeur, ou supprime la ligne si seule la prod reçoit des webhooks.

### 3.4 Donately

Tableau de bord Donately → réglages de l'API → générer une nouvelle clé, puis **révoquer l'ancienne**.

### 3.5 Secrets de dev (facultatif)

Le `whsec_...` de `application-dev.properties` vient de `stripe listen` : il change à chaque session locale et ne sert
qu'en local. Rien à faire, sauf s'il a servi ailleurs.

---

## 4. Déployer le nouveau mot de passe Jasypt, puis le jar

Dans l'ordre CI, puis beta, puis prod. Pour chaque service (`meteor-ci`, `meteor-beta`, `meteor`) :

1. Sur le serveur, remplacer la valeur de `JASYPT_ENCRYPTOR_PASSWORD` là où la recherche de l'étape 0 l'a trouvée
   (unité systemd, `EnvironmentFile`…), puis `systemctl daemon-reload`.
2. Mettre à jour les scripts de sauvegarde (`/root/scripts/backup-bdd-meteor.sh`, `/root/bckpConfigMeteor.sh`) s'ils
   contiennent le mot de passe MySQL.
3. Pousser le commit de l'étape 2 : CircleCI construit le jar et Ansible le déploie (page de maintenance, arrêt,
   copie, démarrage).
4. Vérifier :
   ```bash
   journalctl -u meteor -n 200 | grep -iE 'jasypt|DecryptionException|Access denied|AuthenticationFailed'
   curl -s https://meteor.open-sky.fr/jsrm/actuator/info
   ```
   - le service démarre (aucune `DecryptionException`) ;
   - connexion d'un utilisateur : tout le monde est déconnecté, c'est normal (nouveau `jwtSecret`) ;
   - un mail part (inscription ou mot de passe oublié) ;
   - Stripe → Webhooks → l'endpoint → renvoyer un événement de test, qui doit recevoir une réponse 200 ;
   - le compteur de dons de la page stat-meteor, qui lit Donately, s'affiche.

En cas d'échec, remets l'ancien `JASYPT_ENCRYPTOR_PASSWORD` et l'ancien jar. Les secrets déjà changés à la source,
en revanche, ne reviennent pas en arrière : il faut corriger la valeur chiffrée et redéployer.

---

## 5. Postes de dev et CI

- `rocket-motor-design/.env` (ignoré par git) : mettre le nouveau `JASYPT_ENCRYPTOR_PASSWORD`.
- CircleCI → Project Settings → Environment Variables (et les contexts) : s'il y a une variable Jasypt, la remplacer.
- Le docker-compose de Claude lit le `.env` du backend : rien d'autre à faire.

---

## 6. Clôture

- `./check-jasypt-leak.sh` : la partie 1 doit afficher « ne se déchiffre pas » partout. Supprime ensuite le script.
- Supprime l'ancien mot de passe Jasypt du trousseau, ou marque-le comme compromis.
- Facultatif : purger l'historique avec `git filter-repo`. Ce n'est plus nécessaire une fois tout changé, et cela
  oblige tout le monde à re-cloner.
- Pour éviter que ça se reproduise : un hook pre-commit ou une GitHub Action avec `gitleaks`, qui bloque un commit
  contenant `jasypt.encryptor.password=` ou un secret en clair.
