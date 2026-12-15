---
name: start-app
description: Démarre l'application METEOR (frontend Vite, sans back-end) pour que l'utilisateur la teste lui-même dans son navigateur, puis donne l'adresse à ouvrir. À utiliser quand l'utilisateur demande de lancer, démarrer ou relancer l'app, le local ou le front « pour que je teste / que je regarde », ou de l'arrêter. Ne lance AUCUN test.
---

# Démarrer METEOR pour des tests manuels

**Ne lancer aucun test** (ni Vitest, ni Cypress, même pour une capture) : l'utilisateur teste lui-même.
La vérification se limite à ce que fait le script (l'app répond en HTTP).

## Démarrer

```bash
<dépôt>/.claude/skills/start-app/start-app.sh
```

Le script démarre Vite sur `0.0.0.0:8080` s'il ne répond pas, attend qu'il réponde et affiche l'adresse. Il rend
la main : Vite reste en arrière-plan. Il n'y a plus de back-end ni de compte : les données sont enregistrées dans
le navigateur (IndexedDB) et les calculs tournent en JavaScript.

Variables : `APP_HOST` (adresse donnée au navigateur, défaut : IP du conteneur), `LOG_DIR`
(défaut `$TMPDIR/meteor-app`).

## Arrêter ou redémarrer

- `start-app.sh stop` : arrête Vite (c'est ce que fait le skill `stop-app`).
- `start-app.sh restart` : redémarre Vite.

## Rendre compte

Donner à l'utilisateur :
- l'adresse de l'app, `http://<IP du conteneur>:8080/` (pas `localhost` : son navigateur tourne sur l'hôte) ;
- que ses données restent dans son navigateur (page Sauvegarde pour exporter ou importer) ;
- où est le journal, et qu'il suffit de demander pour arrêter.

En cas d'erreur, montrer la fin du journal et la cause, sans relancer en boucle.
