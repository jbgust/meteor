# Procédure : tout changer, en partant du principe que tout est compromis

Le mot de passe Jasypt a été committé en clair dans `application-dev.properties` entre `00825a3` (2021-10-11)
et `59d3938` (2023-05-27), puis poussé sur GitHub : toute valeur `ENC(...)` chiffrée avec lui est lisible. On part du
principe que **tout** ce qui donne un accès à METEOR peut être connu d'un tiers : les secrets de l'application, mais
aussi les comptes d'administration, les jetons de CI et les clés SSH. Réécrire l'historique git ne sert à rien, les
clones existent déjà : **il faut changer chaque secret à la source**.

Principes de la migration :
- **un mot de passe Jasypt différent par environnement** (ci, beta, prod) : chaque profil porte ses propres secrets,
  et `application.properties` ne contient plus rien de chiffré. Le profil `dev` n'a plus aucun secret chiffré, donc plus
  besoin du mot de passe Jasypt sur les postes de dev ni dans le conteneur Claude ;
- on quitte `PBEWithMD5AndDES` sans IV pour le défaut de jasypt-spring-boot 4 : `PBEWITHHMACSHA512ANDAES_256` avec un
  IV aléatoire. L'algorithme est réglé **par profil** : un environnement pas encore tourné garde l'ancien ;
- **d'abord ci et beta** (phase B), pour valider toute la mécanique sans toucher à la prod ;
- **puis la prod par bascule de profil** (phase C) : un nouveau profil `production` contient les nouveaux secrets,
  l'ancien profil `prod` reste intact. Basculer, c'est changer `spring.profiles.active` et le mot de passe Jasypt du
  service ; revenir en arrière, c'est remettre `prod`. La page de maintenance couvre la bascule.

> Ne jamais coller un secret en clair dans un fichier suivi par git, dans un ticket ou dans une conversation avec Claude.
> Les scripts lisent les secrets avec `read -s` : ils ne s'affichent pas et ne vont pas dans l'historique du shell.

Outils (à la racine du backend, ignorés par git, **à lancer dans ton propre terminal**) :

| Script | Rôle |
|---|---|
| `./rotate-secrets.sh <profil>` | nouveau mot de passe Jasypt pour le profil ; pour chaque secret : Entrée = garder, `g` = générer, sinon nouvelle valeur ; rechiffre en AES-256, relit et vérifie. Testé par `src/test/shell/rotate-secrets-test.sh` |
| `./update-secret.sh <profil> <clé>` | change **un** secret en gardant le mot de passe Jasypt du profil : rien à modifier dans le service (`g` = générer, sinon saisie confirmée). Testé par `src/test/shell/update-secret-test.sh` |
| `./read-secrets.sh <profil>` | affiche en clair les secrets d'un profil (trousseau, vérification) |
| `./check-jasypt-leak.sh` | vérifie si l'ancien mot de passe déchiffre encore quelque chose |

`SecretsConfigurationTest` garde la structure : rien de chiffré dans `application.properties` ni dans `dev`, chaque
profil déployé chiffre tous ses secrets, chaque profil déployé a ses journaux dans `logback-spring.xml` (les
statistiques en dépendent), et `production` est configuré exactement comme `prod`, secrets et réglage Jasypt mis à
part. Le code traite les deux profils de la même façon : `logback-spring.xml` les nomme ensemble
(`prod | production`) et le seul autre choix par profil, `MailService`, porte sur `!dev`.

---

## 0. Inventaire

### Secrets de l'application

| Secret | ci | beta | prod → production | Où le changer |
|---|---|---|---|---|
| Mot de passe Jasypt | propre à ci | propre à beta | propre à la prod | généré par `rotate-secrets.sh`, puis variable `JASYPT_ENCRYPTOR_PASSWORD` du service |
| MySQL | `meteor_ci_db` | `meteor_ci_db` (**le même que ci**) | `meteor_prod_db` | `ALTER USER` sur le serveur |
| `app.jwtSecret` | généré | généré | généré | rien d'autre à faire |
| Mail (`spring.mail.password`) | `postmaster.meteor` | `postmaster.meteor` | `postmaster.meteor` + variable `EMAIL_PASSWORD` du serveur (appender `EMAIL`) | OVH Manager |
| `stripe.webhook.signing.secret` | valeur commune de l'ancien `application.properties` | idem | secret de l'endpoint prod | tableau de bord Stripe |
| `donately.api.key` | clé du compte Donately | idem | idem | tableau de bord Donately |
| `donately.account.id` | pas un secret, seulement rechiffré | idem | idem | rien |

**Ressources partagées entre la prod et les autres environnements** : les changer pendant la phase B casserait la
prod. Pour chacune, choisir avant de commencer :

| Ressource | Recommandé |
|---|---|
| Boîte mail `postmaster.meteor` | créer une boîte dédiée à ci et beta dans OVH (et changer `spring.mail.username` des deux profils) ; sinon, en phase B, donner à ci et beta le mot de passe **actuel**, puis les rechiffrer après la phase C (voir C.3) |
| Clé Donately | ci et beta n'ont pas besoin des vrais dons : leur donner une fausse valeur (`fakeKey`) en phase B ; la vraie clé ne change qu'en phase C |
| Secret Stripe commun | s'il correspond à un endpoint de test qui vise ci, le renouveler en phase B ; sinon une fausse valeur |
| `meteor_ci_db` (ci et beta) | tourner ci et beta ensemble ; facultatif : un utilisateur MySQL par environnement |

### Accès d'administration (phases A et D)

| Accès | Ce qu'il permet | A faire |
|---|---|---|
| Compte GitHub | pousser du code, donc déployer en prod via CircleCI | mot de passe, 2FA, révoquer les jetons personnels, apps OAuth, clés SSH et deploy keys inconnues |
| Compte et jetons CircleCI | lire les variables, lancer des déploiements | mot de passe, révoquer les jetons personnels dont `CIRCLECI_TOKEN` (`docker-claude-code/.env`) |
| Clés SSH de déploiement CircleCI (backend `fb:23:4a:…`, frontend `5f:7e:ed:…`) | se connecter au serveur avec `become` : root | nouvelles paires de clés (phase D) |
| Accès SSH / root au serveur | tout | mot de passe root, `authorized_keys` de root et de `ansible_user` |
| Compte OVH | DNS, mails, serveur | mot de passe, 2FA |
| Compte Cloudflare | DNS, cache, certificats | mot de passe, 2FA, révoquer les jetons d'API |
| Comptes Stripe et Donately | paiements, dons | mot de passe, 2FA ; clés API non utilisées par METEOR : à révoquer |
| Sonatype Central + clé GPG (publication de jsrm) | publier une fausse version de jsrm | nouveau jeton (`~/.m2/settings.xml`), révoquer la clé GPG si elle a pu fuiter |
| Jeton Coveralls (`COVERALLS_REPO_TOKEN`, CircleCI jsrm) | fausser la couverture | régénérer |
| Compte `ci@open-sky.fr` (`USER_METEOR_PASSWORD` de CircleCI, e2e en CI) | se connecter à ci-meteor | nouveau mot de passe en base ci et dans CircleCI ; après la fusion de `serverless` dans `master` : supprimer la variable et le compte, plus rien ne s'en sert |
| Compte `dev@meteor.fr` (admin, mot de passe dans `cypress.env.json` et `data-mysql.sql`) | **admin sur ci-meteor** : le profil ci exécute `data-mysql.sql` | voir phase D |

Sur le serveur, repérer tout fichier qui contient un des secrets de l'application :

```bash
# sur ssh.open-sky.fr, en root
systemctl cat meteor meteor-beta meteor-ci 2>/dev/null | grep -nE 'JASYPT|EMAIL_PASSWORD|EnvironmentFile'
grep -rlE 'JASYPT_ENCRYPTOR_PASSWORD|EMAIL_PASSWORD|meteor_prod_db|meteor_ci_db' \
  /etc/systemd /etc/default /home/meteor* /root/scripts /root/*.sh 2>/dev/null
```

En particulier `/root/scripts/backup-bdd-meteor.sh` et `/root/bckpConfigMeteor.sh` (cron de 23 h) : s'ils se connectent
à MySQL avec `meteor_prod_db`, ils casseront au prochain passage. Note la liste : ce sont les fichiers à modifier aux phases B et C.

---

## Phase A : avant tout (sans coupure)

### A.1 Le serveur est-il sain ?

Changer des secrets sur un serveur déjà compromis ne sert à rien : l'intrus lirait les nouveaux. Vérifier d'abord :

```bash
last -n 30; lastb -n 30 2>/dev/null | head       # connexions récentes
cat /root/.ssh/authorized_keys /home/*/.ssh/authorized_keys   # chaque clé doit être connue
awk -F: '$3 == 0 || $7 !~ /nologin|false/' /etc/passwd     # comptes root ou avec un shell
crontab -l; ls /etc/cron.d                           # tâches planifiées connues
```

Au moindre doute (clé inconnue, compte inconnu, tâche inconnue) : arrêter ici et reconstruire le serveur.

### A.2 Comptes d'administration

Pour GitHub, CircleCI, OVH, Cloudflare, Stripe et Donately : nouveau mot de passe, 2FA activée, déconnexion de toutes
les sessions, révocation des jetons et clés listés dans l'inventaire. **Commencer par GitHub et CircleCI** : ce sont eux
qui déploient en prod.

### A.3 Préparer

- Choisir pour chaque ressource partagée (tableau de l'inventaire).
- Avoir sous la main : le trousseau, l'ancien mot de passe Jasypt, l'accès root au serveur, OVH Manager, Stripe, Donately.
- Vérifier que `./read-secrets.sh ci` lit bien les valeurs actuelles avec l'ancien mot de passe : c'est aussi celui que
  demande `rotate-secrets.sh`.

---

## Phase B : ci et beta

### B.1 Déployer la nouvelle structure, sans rien changer

Le commit qui déplace les secrets dans chaque profil ne change aucune valeur : la configuration effective de ci, beta
et prod est identique, seul `dev` perd ses secrets chiffrés. Le pousser seul d'abord : CircleCI le déploie sur ci, puis
la prod après approbation. Vérifier que ci et la prod démarrent comme avant.

### B.2 Rechiffrer ci et beta (sur ton poste)

```bash
cd backend
./rotate-secrets.sh ci      # MySQL : g pour générer le mot de passe de meteor_ci_db ; jwtSecret : g
./rotate-secrets.sh beta    # MySQL : saisir le mot de passe de meteor_ci_db généré juste avant ; jwtSecret : g
```

Chaque appel demande l'ancien mot de passe Jasypt (pour relire `donately.account.id`), puis les valeurs choisies au
tableau des ressources partagées. Il affiche le nouveau mot de passe Jasypt de l'environnement (et pour ci celui de
MySQL, avec l'`ALTER USER`) : les ranger dans le trousseau, puis l'écran est effacé.

```bash
git diff src/main/resources   # uniquement des ENC(...) et l'ancien algorithme retiré de ci et beta
./read-secrets.sh ci     # avec le nouveau mot de passe de ci : tout se lit
git commit -m "Rotate ci and beta secrets" src/main/resources   # sans pousser pour l'instant
```

### B.3 Basculer ci et beta

```bash
# sur le serveur, en root
for s in meteor-beta meteor-ci; do /root/scripts/meteor-maintenance.sh $s stopBack; systemctl stop $s; done
```

1. MySQL : `ALTER USER 'meteor_ci_db'@'<host>' IDENTIFIED BY '<nouveau>';` pour chaque host de
   `SELECT user, host FROM mysql.user WHERE user = 'meteor_ci_db';`.
2. `JASYPT_ENCRYPTOR_PASSWORD` de `meteor-ci` et de `meteor-beta` : **chacun son nouveau mot de passe**, là où l'étape 0
   les a trouvés, puis **`systemctl daemon-reload`**. Sans lui, systemd garde l'ancienne version de l'unité en mémoire :
   même après un redémarrage, le service démarre avec l'ancien mot de passe et échoue à la connexion MySQL
   (`Error creating bean with name 'userRepository' … entityManagerFactory`). Vérifier avec
   `systemctl show meteor-ci -p NeedDaemonReload` : la réponse doit être `NeedDaemonReload=no`.
3. Pousser le commit : CircleCI déploie ci automatiquement (le playbook relance le service et lève la maintenance).
   Si le commit est parti avant l'étape 2 : `systemctl daemon-reload && systemctl restart meteor-ci` une fois l'unité
   corrigée.
   **Ne pas approuver la prod** tant que ci n'est pas validée ; ce jar ne change rien pour la prod de toute façon.
4. `meteor-beta` n'a pas de déploiement CircleCI : y copier le jar (`/home/meteor-beta/RocketMotorDesign.jar`) et
   redémarrer, ou le laisser arrêté et le désactiver s'il ne sert plus.

### B.4 Valider sur ci

```bash
journalctl -u meteor-ci -n 200 | grep -iE 'jasypt|DecryptionException|Access denied|AuthenticationFailed'
curl -s https://ci-meteor.open-sky.fr/jsrm/actuator/info
```

- démarrage sans `DecryptionException` ni `Access denied` ;
- connexion (tout le monde est déconnecté : nouveau `jwtSecret`), un calcul moteur, un calcul fusée ;
- un mail part, si ci a de vrais identifiants mail ;
- les tests e2e de la CI passent ;
- `./check-jasypt-leak.sh` : ci et beta ne se déchiffrent plus avec l'ancien mot de passe.

Toute la mécanique de la phase C est ainsi validée.

---

## Phase C : la prod, par bascule de profil

### C.1 Préparer, sans coupure

1. **Nouveaux secrets des services, sans couper l'ancien** :
   - Stripe → Webhooks → l'endpoint prod → « Renouveler la clé secrète » avec une expiration de l'ancienne à 24 h :
     les deux sont acceptés jusqu'à la bascule ;
   - Donately → créer une nouvelle clé d'API, **sans révoquer l'ancienne** pour l'instant ;
   - mail OVH : choisir le nouveau mot de passe (`openssl rand -base64 24`) et le ranger, **sans l'appliquer** : OVH ne
     garde pas l'ancien en parallèle, il ne sera appliqué que pendant la bascule.
2. Créer le profil `production` :
   ```bash
   ./rotate-secrets.sh production    # MySQL : g pour générer le mot de passe de meteor_prod_db ; jwtSecret : g
   git diff; git status              # nouveau fichier application-production.properties, application-prod intact
   ./read-secrets.sh production
   git commit -m "Add the production profile with rotated secrets" src/main/resources
   ```
3. Pousser, valider ci, puis approuver le déploiement prod : le jar contient les profils `prod` et `production`, le
   service tourne toujours en `prod`, rien ne change pour les utilisateurs.

### C.2 Basculer (fenêtre de maintenance)

**Avant tout**, vérifier que le jar de la prod contient le profil `production` (déploiement prod de C.1.3 approuvé
et terminé). Sinon le service, passé en `production`, démarre sans configuration et s'arrête aussitôt, avec des
avertissements « Appender named [FILE-APPENDER] not referenced » :

```bash
unzip -l /home/meteor/RocketMotorDesign.jar | grep -c application-production.properties   # doit afficher 1
```

```bash
# sur le serveur, en root
/root/scripts/meteor-maintenance.sh meteor stopBack
systemctl stop meteor
```

1. MySQL : `ALTER USER 'meteor_prod_db'@'<host>' IDENTIFIED BY '<nouveau>';` pour chaque host.
2. OVH Manager → `postmaster.meteor` → appliquer le nouveau mot de passe préparé en C.1 ; mettre à jour `EMAIL_PASSWORD`
   sur le serveur, et les scripts de sauvegarde s'ils contiennent le mot de passe MySQL.
3. Service `meteor` : `spring.profiles.active` de `prod` à **`production`**, et le nouveau `JASYPT_ENCRYPTOR_PASSWORD`
   de la prod (unité systemd ou `EnvironmentFile`), puis `systemctl daemon-reload && systemctl start meteor`. Le
   `daemon-reload` est indispensable : sans lui, le service repart en `prod` avec l'ancien mot de passe (vérifier
   `systemctl show meteor -p NeedDaemonReload` → `no`).
4. Vérifier :
   ```bash
   journalctl -u meteor -n 200 | grep -iE 'profiles are active|jasypt|DecryptionException|Access denied|AuthenticationFailed'
   ```
   - `The following 1 profile is active: "production"` ;
   - connexion, calcul, un mail part, les journaux du jour (`/home/meteor/log/meteor.<date>.txt`) se remplissent :
     sans eux, plus de statistiques ;
   - Stripe → l'endpoint → renvoyer un événement de test : réponse 200 ;
   - le compteur de dons de la page de statistiques s'affiche.
5. Lever la maintenance : `/root/scripts/meteor-maintenance.sh meteor startBack`.

**Retour arrière** : remettre `prod` et l'ancien mot de passe Jasypt dans le service. Les secrets déjà changés à la
source ne suivent pas : remettre aussi l'ancien mot de passe MySQL (`ALTER USER`) et l'ancien mot de passe OVH, le temps
de corriger. C'est pourquoi les changements à la source sont faits en dernier, juste avant le démarrage.

### C.3 Fermer l'ancien

1. Donately : **révoquer l'ancienne clé**. Stripe : l'ancienne expire seule (ou la faire expirer tout de suite).
2. Si ci et beta ont reçu le mot de passe mail actuel en phase B : `./rotate-secrets.sh ci` puis `beta`, avec Entrée
   partout sauf `spring.mail.password` (nouveau mot de passe OVH), ou leur créer la boîte dédiée.
3. Une fois la prod stable quelques jours, supprimer `application-prod.properties` et ramener
   `<springProfile name="prod | production">` à `production` dans `logback-spring.xml` (et le test qui le vérifie).
   Le profil `prod` n'existe alors plus : impossible de redémarrer par erreur avec les anciens secrets.

---

## Phase D : le reste des accès

1. **Clés SSH de déploiement**. Pour le backend, puis pour le frontend :
   ```bash
   ssh-keygen -t ed25519 -C "circleci-meteor-backend" -f circleci-backend -N ""
   ```
   - ajouter `circleci-backend.pub` dans `authorized_keys` de l'utilisateur Ansible sur le serveur ;
   - CircleCI → Project Settings → SSH Keys : ajouter la clé privée, supprimer l'ancienne ;
   - remplacer l'empreinte dans `add_ssh_keys` de `.circleci/config.yml` ;
   - retirer l'ancienne clé publique du serveur, puis supprimer les fichiers locaux.

   Changer aussi ta propre clé SSH si elle a pu fuiter.
2. **`ci@open-sky.fr`** : nouveau mot de passe en base ci, puis dans CircleCI (`USER_METEOR_PASSWORD`).
3. **`dev@meteor.fr` sur ci-meteor** : c'est un admin dont le mot de passe est dans le dépôt, et le profil ci l'insère
   via `data-mysql.sql`. Supprimer ce compte de la base ci, ou ne plus exécuter `data-mysql.sql` en ci.
4. **Variables CircleCI** des trois projets (et les contexts) : remplacer toute variable qui contient un ancien secret.
5. **jsrm** : nouveau jeton Sonatype Central dans `~/.m2/settings.xml`, jeton Coveralls dans CircleCI.
6. **Postes et conteneur Claude** : le profil dev n'a plus besoin de mot de passe Jasypt : retirer
   `JASYPT_ENCRYPTOR_PASSWORD` de `backend/.env` (et de `.env.example`). Nouveau `CIRCLECI_TOKEN` dans
   `docker-claude-code/.env`. L'ancien mot de passe Jasypt apparaît aussi dans les transcriptions locales
   de Claude Code (`~/.claude/projects/`) : sans importance une fois changé.
7. **Clôture** :
   - `./check-jasypt-leak.sh` une dernière fois, puis supprimer ce script ;
   - marquer l'ancien mot de passe Jasypt et les anciens secrets comme compromis dans le trousseau ;
   - empêcher la récidive : hook pre-commit ou GitHub Action `gitleaks`, qui bloque un commit contenant
     `jasypt.encryptor.password=` ou un secret en clair.

Facultatif : purger l'historique avec `git filter-repo`. Inutile une fois tout changé, et cela oblige à re-cloner.

---

## Rotation ordinaire, après la migration

Pour changer les secrets d'un environnement plus tard (départ d'un collaborateur, doute sur une fuite, rotation
périodique), sans recommencer toute la procédure :

1. `./rotate-secrets.sh <profil>` : mot de passe Jasypt actuel du profil, puis pour chaque secret Entrée (garder),
   `g` (générer) ou la nouvelle valeur. Il affiche le nouveau mot de passe Jasypt (et l'`ALTER USER` si le mot de passe
   MySQL change) : les ranger dans le trousseau.
2. `./read-secrets.sh <profil>` avec le nouveau mot de passe : tout doit se lire ; `git diff` : uniquement des `ENC(...)`.
3. Sur le serveur : `ALTER USER` si besoin, `JASYPT_ENCRYPTOR_PASSWORD` du service, **`systemctl daemon-reload`**.
4. Commit, push, déploiement ; vérifier le démarrage comme en B.4 ou C.2.

Changer seulement le mot de passe Jasypt, c'est répondre Entrée à tous les secrets.

Pour changer **un seul** secret (par exemple le mot de passe mail après un changement dans OVH) sans toucher au
mot de passe Jasypt : `./update-secret.sh <profil> <clé>`, puis commit et déploiement. Pas de `daemon-reload` : le
service garde son mot de passe Jasypt. Les scripts partagent leurs fonctions Jasypt dans `jasypt-common.sh`.

