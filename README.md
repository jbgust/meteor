# Meteor [![CircleCI](https://circleci.com/gh/jbgust/meteor/tree/master.svg?style=svg)](https://circleci.com/gh/jbgust/meteor/tree/master)
A web application to help conception of solid rocket motor. This tool use the [JSRM library](https://github.com/jbgust/jsrm) (based on Richard Nakka SRM Excel file).

Frontend only: Vue 3, Vuetify 4, Vuex, built with Vite. Computations, authentication and storage are done by the
JSRM backend, whose URL is set by `VITE_METEOR_BACKEND_BASE_URL` (`.env` points to `http://localhost:8090`;
`.env.production`, `.env.beta`, `.env.ci` and `.env.cypress` are selected with `--mode`).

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
npm run build                 # uses .env.production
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
The `cypress/e2e/mock` specs mock the backend; the `cypress/e2e/IT` specs need a running backend.
Credentials are read with `cy.env()` (from `cypress.env.json` locally, `--env` on the CI), public values
(`urlAuth`, `prefixProxy`) with `Cypress.expose()` (defaults in `cypress.config.js`, override with `--expose`).
```
npm run dev
npm run cypress-run -- --spec "cypress/e2e/mock/*.cy.js"
```
`cypress-ci-local.sh` runs the specs in the `cypress/included` Docker image, as the CI does.
