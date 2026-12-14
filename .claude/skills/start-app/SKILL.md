---
name: start-app
description: Démarre l'application METEOR (backend local, même code que la Lambda, + frontend Vite) pour que l'utilisateur la teste lui-même dans son navigateur, puis donne l'adresse à ouvrir. À utiliser quand l'utilisateur demande de lancer, démarrer ou relancer l'app, le local, le front ou le back « pour que je teste / que je regarde », ou de l'arrêter. Ne lance AUCUN test.
---

# Démarrer METEOR pour des tests manuels

**Ne lancer aucun test** (ni Vitest, ni `./mvnw verify`, ni Cypress, même pour une capture) : l'utilisateur
teste lui-même. La vérification se limite à ce que fait le script (l'app répond en HTTP).

## Démarrer

```bash
<monorepo>/.claude/skills/start-app/start-app.sh
```

Le script :
- construit le jar de la Lambda (`./mvnw package -DskipTests`) et démarre, s'il ne répond pas sur
  `127.0.0.1:8090/api/health`, `com.rocketmotordesign.local.LocalServer` : le même routeur que la Lambda, servi par
  le serveur HTTP du JDK. Aucune base de données, aucun secret ;
- démarre Vite sur `0.0.0.0:8080`. Vite relaie `/api` vers `localhost:8090` (comme CloudFront vers la Lambda) :
  le navigateur de l'utilisateur ne parle qu'au port 8080 ;
- attend que les deux répondent et affiche les adresses. Il rend la main : les processus restent en arrière-plan.

Lancer le script au premier plan (timeout ~4 min : la première construction télécharge les dépendances).

Variables : `APP_HOST` (adresse donnée au navigateur, défaut : IP du conteneur), `BACKEND_DIR`
(défaut `back-end/` du monorepo), `LOG_DIR` (défaut `$TMPDIR/meteor-app`).

## Arrêter ou redémarrer

- `start-app.sh stop` : arrête le backend et Vite (c'est ce que fait le skill `stop-app`).
- `start-app.sh restart` : redémarre tout (le jar est reconstruit).

## Rendre compte

Donner à l'utilisateur :
- l'adresse de l'app, `http://<IP du conteneur>:8080/` (pas `localhost`). Pas de compte : il n'y a plus de
  connexion, les moteurs, propergols et fusées sont enregistrés dans le navigateur (localStorage) ;
- où sont les journaux, et qu'il suffit de demander pour arrêter.

En cas d'erreur, montrer la fin du journal concerné et la cause, sans relancer en boucle.
