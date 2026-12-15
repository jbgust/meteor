# Meteor [![CircleCI](https://circleci.com/gh/jbgust/meteor/tree/master.svg?style=svg)](https://circleci.com/gh/jbgust/meteor/tree/master)
A web application to help conception of solid rocket motor. This tool use the [JSRM library](https://github.com/jbgust/jsrm) (based on Richard Nakka SRM Excel file).

No backend: Vue 3, Vuetify 4, Vuex, built with Vite into static files. The JSRM computations run in the browser
(JavaScript port in `src/modules/jsrm/`, in a Web Worker), and motors, propellants and rockets are stored in the
browser (IndexedDB). The `/backup` page exports and imports them. `.env.beta` and `.env.ci` are selected with `--mode`.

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
npm run build -- --mode beta  # uses .env.beta
npm run preview               # serves the build locally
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
No backend and no account: each spec starts with an empty local database (IndexedDB). The `cypress/e2e/IT` specs
use the real computations of the application; the `cypress/e2e/mock` specs replace some answers of its local Axios
adapter (`cy.mockApi`, `cy.spyApi` and `cy.saveLocalData` in `cypress/support/mockCommands.js`).
```
npm run dev
npm run cypress-run
```
`cypress-ci-local.sh` runs the specs in the `cypress/included` Docker image, as the CI does.
