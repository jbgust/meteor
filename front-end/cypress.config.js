// No `import { defineConfig } from 'cypress'`: on the CI, Cypress runs from the cypress/included docker image
// without node_modules, and an ES module import cannot resolve its global cypress package (NODE_PATH only
// works for require). defineConfig only returns its argument, a plain object is the same configuration.
//
// No backend: the specs only need the application (npm run dev). Its data is stored in the browser and its
// computations run in JavaScript (see cypress/support/mockCommands.js).
/** @type {import('cypress').ConfigOptions} */
export default {
    e2e: {
        baseUrl: 'http://localhost:8080',
        // the shaped grains are computed in the browser: a few seconds, more on the CI
        defaultCommandTimeout: 15000,
        testIsolation: false,
        experimentalRunAllSpecs: true
    }
}
