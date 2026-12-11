// No `import { defineConfig } from 'cypress'`: on the CI, Cypress runs from the cypress/included docker image
// without node_modules, and an ES module import cannot resolve its global cypress package (NODE_PATH only
// works for require). defineConfig only returns its argument, a plain object is the same configuration.
/** @type {import('cypress').ConfigOptions} */
export default {
    // Public values, read with Cypress.expose(); override with `cypress run --expose key=value`.
    // Credentials (user, password, passwordUserTestToken) are read with cy.env(): cypress.env.json locally,
    // `--env` on the CI.
    expose: {
        urlAuth: 'http://172.17.0.1:8090/auth/signin',
        prefixProxy: ''
    },
    e2e: {
        baseUrl: 'http://localhost:8080',
        testIsolation: false,
        experimentalRunAllSpecs: true
    }
}
