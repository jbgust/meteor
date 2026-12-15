// Loaded before every spec.
//
// No backend: motors, propellants and rockets are stored in the browser (IndexedDB) and the computations run in
// JavaScript. Each spec starts with an empty local database.
import './commands.js'
import './mockCommands.js'

before(() => {
    cy.clearLocalData()
})

beforeEach(() => {
    // the tests check English texts, whatever the language of the browser
    localStorage.setItem('meteor-locale', 'en')
})
