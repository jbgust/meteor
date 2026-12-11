---
name: start-app
description: Démarre l'application METEOR (backend Spring en profil dev + frontend Vite) pour que l'utilisateur la teste lui-même dans son navigateur, puis donne l'adresse à ouvrir. À utiliser quand l'utilisateur demande de lancer, démarrer ou relancer l'app, le local, le front ou le back « pour que je teste / que je regarde », ou de l'arrêter. Ne lance AUCUN test.
---

# Démarrer METEOR pour des tests manuels

**Ne lancer aucun test** (ni Vitest, ni `./mvnw verify`, ni Cypress, même pour une capture) : l'utilisateur
teste lui-même. La vérification se limite à ce que fait le script (l'app répond en HTTP).

## Démarrer

```bash
<monorepo>/.claude/skills/start-app/start-app.sh
```

Le script :
- démarre le backend s'il ne répond pas sur `:8090` : `./mvnw spring-boot:run` en profil `dev`, `TZ=Europe/Paris`
  (même fuseau que MySQL). Le profil dev n'a aucun secret chiffré : pas besoin du mot de passe Jasypt.
  Il faut la MySQL de dev sur `localhost:3308` (service `mysql` du docker-compose du conteneur Claude) ;
- démarre Vite sur `0.0.0.0:8080` avec `VITE_METEOR_BACKEND_BASE_URL=http://<IP du conteneur>:8090` :
  le navigateur de l'utilisateur tourne sur l'hôte, où `localhost` ne mène pas au conteneur (ports non publiés) ;
- attend que les deux répondent et affiche les adresses. Il rend la main : les processus restent en arrière-plan.

Lancer le script au premier plan (timeout ~6 min : le premier démarrage du backend compile).

Variables : `APP_HOST` (adresse donnée au navigateur, défaut : IP du conteneur), `BACKEND_DIR`
(défaut `back-end/` du monorepo), `LOG_DIR` (défaut `$TMPDIR/meteor-app`).

## Arrêter ou redémarrer

- `start-app.sh stop` : arrête le backend et Vite (c'est ce que fait le skill `stop-app`).
- `start-app.sh restart` : redémarre tout. À faire après des e2e : la base de dev n'est réinitialisée
  qu'au démarrage du backend.

## Rendre compte

Donner à l'utilisateur :
- l'adresse de l'app, `http://<IP du conteneur>:8080/` (pas `localhost`) ;
- le compte de test : `dev@meteor.fr`, celui de `front-end/cypress.env.json` (rôles utilisateur, admin et
  bêta-testeur, donc menu « Conception de fusée » visible). Ne pas recopier le mot de passe ;
- où sont les journaux, et qu'il suffit de demander pour arrêter.

En cas d'erreur, montrer la fin du journal concerné et la cause, sans relancer en boucle.
