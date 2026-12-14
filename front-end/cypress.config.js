// No `import { defineConfig } from 'cypress'`: on the CI, Cypress runs from the cypress/included docker image
// without node_modules, and an ES module import cannot resolve its global cypress package (NODE_PATH only
// works for require). defineConfig only returns its argument, a plain object is the same configuration.
/** @type {import('cypress').ConfigOptions} */
export default {
    // Public values, read with Cypress.expose(); override with `cypress run --expose key=value`.
    // prefixProxy: path of the API, as served by CloudFront and by the Vite development server.
    expose: {
        prefixProxy: '/api'
    },
    e2e: {
        baseUrl: 'http://localhost:8080',
        testIsolation: false,
        experimentalRunAllSpecs: true
    }
}
