import { defineConfig } from 'cypress'

export default defineConfig({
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
})
