---
name: start-app
description: Démarre l'application METEOR (frontend Vite, sans back-end) pour que l'utilisateur la teste lui-même dans son navigateur, puis donne l'adresse à ouvrir. À utiliser quand l'utilisateur demande de lancer, démarrer ou relancer l'app, le local ou le front « pour que je teste / que je regarde ». Ne lance AUCUN test.
---

# Démarrer METEOR pour des tests manuels

**Ne lancer aucun test** (ni Vitest, ni Cypress, même pour une capture) : l'utilisateur teste lui-même. La
vérification se limite à ce que fait le script (l'app répond en HTTP).

## Démarrer

```bash
<dépôt>/.claude/skills/start-app/start-app.sh
```

Le script démarre Vite sur `0.0.0.0:8080`, attend qu'il réponde et affiche l'adresse. Il rend la main : Vite reste en
arrière-plan. Il n'y a ni back-end, ni base de données, ni compte : les calculs et les données sont dans le navigateur.

Variables : `APP_HOST` (adresse donnée au navigateur, défaut : IP du conteneur), `LOG_DIR` (défaut
`$TMPDIR/meteor-app`).

## Arrêter ou redémarrer

- `start-app.sh stop` : arrête Vite (c'est ce que fait le skill `stop-app`).
- `start-app.sh restart` : redémarre Vite. Les données enregistrées dans le navigateur ne changent pas.

## Rendre compte

Donner à l'utilisateur :
- l'adresse de l'app, `http://<IP du conteneur>:8080/` (pas `localhost` : les ports ne sont pas publiés sur l'hôte) ;
- au besoin, des données d'exemple à importer sur la page Sauvegarde (`/backup`) : fichiers de `export/`. Les données
  sont propres au navigateur et à l'adresse : elles changent si l'IP du conteneur change ;
- où est le journal, et qu'il suffit de demander pour arrêter.

En cas d'erreur, montrer la fin du journal et la cause, sans relancer en boucle.
