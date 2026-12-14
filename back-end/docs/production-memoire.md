# Réglage mémoire et redémarrage automatique en production

Serveur visé : VPS OVH, 1 cœur et 2 Go de RAM. Le backend (service systemd `meteor`, jar dans
`/home/meteor/RocketMotorDesign.jar`, déployé par le playbook `ansible/` à la racine du dépôt) et MySQL tournent sur la même machine.

Sans réglage, Java prend comme limite de heap un quart de la RAM (environ 512 Mo). Il n'y a rien pour
relancer le service s'il tombe en `OutOfMemoryError`, et rien pour protéger MySQL si la JVM grossit.

## 1. Budget mémoire

| Poste | Mémoire visée |
|---|---|
| Système (noyau, sshd, nginx, cache disque minimum) | ~250 Mo |
| MySQL (voir § 4) | ~400 Mo |
| Backend METEOR : heap | 768 Mo |
| Backend METEOR : hors heap (metaspace, threads, code JIT, buffers) | ~250 Mo |
| **Total** | **~1,7 Go sur 2 Go** |

Si le backend **beta** (`application-beta.properties`, port 8092) tourne aussi sur ce VPS, ce budget
ne tient plus. Arrête la beta quand elle ne sert pas (`sudo systemctl stop <service beta>`), ou donne-lui
`-Xmx256m` et descends la prod à `-Xmx640m`.

Pour les calculs de grains lourds (étoile, finocyl, C-slot, moon burner, end burner), la file d'attente du
backend (`ComputationQueue`) n'en lance qu'un à la fois. Un calcul étoile à 8 branches tient donc
largement dans 768 Mo de heap.

## 2. Options Java et redémarrage automatique (override systemd)

On ne modifie pas l'unité `meteor.service` existante : on lui ajoute un fichier d'override, qui survit aux
déploiements Ansible (ils ne font que remplacer le jar et arrêter/démarrer le service).

```bash
sudo systemctl edit meteor
```

Coller ce contenu, enregistrer :

```ini
[Unit]
# au plus 5 redémarrages en 10 minutes, sinon systemd arrête d'insister (boucle de plantage)
StartLimitIntervalSec=600
StartLimitBurst=5

[Service]
# options lues par toute JVM lancée par le service, quel que soit l'ExecStart
Environment="JAVA_TOOL_OPTIONS=-Xms256m -Xmx768m -XX:MaxMetaspaceSize=192m -XX:ReservedCodeCacheSize=64m -Xss512k -XX:+UseSerialGC -XX:+ExitOnOutOfMemoryError"

# relance après un plantage, un OutOfMemoryError (sortie en erreur) ou un kill par le noyau
Restart=on-failure
RestartSec=10

# garde-fou : si la JVM dépasse 1,2 Go au total, systemd la tue (puis la relance) avant qu'elle n'étouffe MySQL
MemoryHigh=1100M
MemoryMax=1200M

# en cas de manque de mémoire sur la machine, le noyau tue la JVM plutôt que MySQL
OOMScoreAdjust=500
```

Puis :

```bash
sudo systemctl daemon-reload
sudo systemctl restart meteor
```

Rôle de chaque option Java :

| Option | Pourquoi |
|---|---|
| `-Xms256m -Xmx768m` | heap de départ et heap maximum (voir le budget) |
| `-XX:MaxMetaspaceSize=192m` | borne la mémoire des classes (Spring, Hibernate…) ; ~120 Mo sont utilisés |
| `-XX:ReservedCodeCacheSize=64m` | borne le code compilé par le JIT (240 Mo réservés par défaut) |
| `-Xss512k` | pile des threads réduite de moitié (Tomcat peut en créer 200) |
| `-XX:+UseSerialGC` | ramasse-miettes le plus économe, adapté à 1 cœur |
| `-XX:+ExitOnOutOfMemoryError` | en cas d'`OutOfMemoryError`, la JVM s'arrête net au lieu de rester à moitié cassée ; `Restart=on-failure` la relance |

### Attention si l'`ExecStart` contient déjà des options

Les options écrites dans la ligne de commande (`java -Xmx... -jar ...`) passent **après** `JAVA_TOOL_OPTIONS`
et l'emportent. Vérifie l'unité actuelle :

```bash
systemctl cat meteor
```

Si l'`ExecStart` contient déjà `-Xmx`, `-Xms` ou d'autres options mémoire, retire-les de l'unité (ou
remets l'`ExecStart` complet dans l'override, précédé d'une ligne `ExecStart=` vide pour effacer l'ancien).

## 3. Vérifications

```bash
# le service a bien pris les options : la JVM l'écrit au démarrage
journalctl -u meteor -b | grep "Picked up JAVA_TOOL_OPTIONS"

# heap maximum réellement appliqué (en octets, 805306368 = 768 Mo)
sudo -u meteor jcmd $(pgrep -f RocketMotorDesign.jar) VM.flags | tr ' ' '\n' | grep MaxHeapSize

# mémoire totale du service et limites systemd
systemctl status meteor | grep -i memory

# test du redémarrage automatique : le service doit repasser "active (running)" après ~10 s
sudo systemctl kill -s KILL meteor
sleep 15 && systemctl status meteor --no-pager | head -5
```

Pour voir les redémarrages passés :

```bash
journalctl -u meteor | grep -E "Scheduled restart|OutOfMemoryError|Main process exited"
```

## 4. MySQL (recommandé)

Dans `/etc/mysql/mysql.conf.d/mysqld.cnf` (ou le fichier de configuration local du serveur) :

```ini
[mysqld]
# cache InnoDB adapté à une petite base (128 Mo par défaut)
innodb_buffer_pool_size = 256M
# le performance schema occupe 100 à 200 Mo, inutile ici
performance_schema = OFF
max_connections = 50
```

Puis `sudo systemctl restart mysql`. Le backend n'utilise qu'une dizaine de connexions (pool Hikari).

## 5. Swap de secours (recommandé)

Un fichier d'échange évite que le noyau tue un processus lors d'un pic court. Il ne remplace pas les réglages
ci-dessus : si le swap est beaucoup utilisé en continu, le serveur ralentit, et il faut revoir le budget.

```bash
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
# n'utiliser le swap qu'en dernier recours
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-swappiness.conf
sudo sysctl -p /etc/sysctl.d/99-swappiness.conf
```

## 6. Réglages applicatifs liés

Ces propriétés du backend (`application-prod.properties`) limitent la charge des calculs. Les valeurs par
défaut sont adaptées à ce VPS :

| Propriété | Défaut | Rôle |
|---|---|---|
| `computation.heavy.max.concurrent` | 1 | calculs de grains lourds en même temps |
| `computation.heavy.max.waiting` | 10 | calculs en attente au maximum, au-delà réponse 503 immédiate |
| `computation.heavy.max.wait.millis` | 30000 | attente maximum d'un calcul, au-delà réponse 503 |
| `computation.star.max.branches` | 12 | branches maximum d'un grain étoile |
| `computation.finocyl.max.fins` | 12 | ailettes maximum d'un finocyl |
| `computation.max.calculation.lines` | 1000 | lignes de calcul maximum, tous grains |

Les refus pour serveur occupé sont tracés dans les logs avec `METEOR[BUSY|...]` et `METEOR[QUEUE|...]`.
S'ils sont fréquents, augmente `computation.heavy.max.wait.millis` plutôt que `max.concurrent` : avec
1 cœur, deux calculs en parallèle ne vont pas plus vite et doublent la mémoire.
