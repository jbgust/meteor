// No `import { defineConfig } from 'cypress'`: on the CI, Cypress runs from the cypress/included docker image
// without node_modules, and an ES module import cannot resolve its global cypress package (NODE_PATH only
// works for require). defineConfig only returns its argument, a plain object is the same configuration.
/** @type {import('cypress').ConfigOptions} */
export default {
    // No backend: the application saves and computes in the browser, the tests only need the front-end.
    e2e: {
        baseUrl: 'http://localhost:8080',
        testIsolation: false,
        experimentalRunAllSpecs: true
    }
}
