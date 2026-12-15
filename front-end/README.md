# Meteor [![CircleCI](https://circleci.com/gh/jbgust/meteor/tree/master.svg?style=svg)](https://circleci.com/gh/jbgust/meteor/tree/master)
A web application to help conception of solid rocket motor. This tool use the [JSRM library](https://github.com/jbgust/jsrm) (based on Richard Nakka SRM Excel file).

Vue 3, Vuetify 4, Vuex, built with Vite, without backend: the motor and rocket computations run in the browser
(JSRM ported to JavaScript, in a Web Worker), motors, propellants and rockets are saved in the browser (IndexedDB)
and can be exported and imported from the Backup page. The build is a set of static files, with no account and no
environment variable.

## Requirements
Node.js 22.12 or later (`nvm use` picks it up from `.nvmrc`).

## Project setup
```
npm install
```

### Development server with hot reload (http://localhost:8080)
```
npm run dev
```

### Production build (to `dist/`)
```
npm run build
npm run preview   # serves the build locally
```

### Unit tests (Vitest)
```
npm run test-unit
```

### Lint (ESLint)
```
npm run lint
```

### End-to-end tests (Cypress)
The specs only need the application: no backend, no credentials. The `cypress/e2e/IT` specs compute and save in
the browser; the `cypress/e2e/mock` specs replace some answers with `cy.mockApi` and record them with `cy.spyApi`
(`cypress/support/mockCommands.js`; the application calls no server, so `cy.intercept` sees nothing). Run them on the build: the dev server compiles each page on its first visit,
which can exceed the Cypress timeouts.
```
npm run build
npm run preview -- --port 8080 &
npm run cypress-run
```
`cypress-ci-local.sh` runs the specs in the `cypress/included` Docker image, as the CI does.
