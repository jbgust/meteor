// ***********************************************************
// This example support/index.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands.js'
import './mockCommands.js'

const TOKEN_STORAGE_KEY = 'accessToken-1'

// JWT of the test user, fetched once per spec
let jwtToken = null

beforeEach(function() {
    localStorage.setItem(TOKEN_STORAGE_KEY, jwtToken)

    // Do not show registration info
    localStorage.setItem('authenticationInfoRead', '1')
    // Do not show the migration dialog at sign-in (tested in export-user-data.cy.js)
    localStorage.setItem('migrationDialogHidden', 'true')
    // nor the migration popup of the home page
    localStorage.setItem('migrationHomeDialogHidden', 'true')
    localStorage.setItem('unitSelected', 'SI_UNITS')
    // the tests check English texts, whatever the language of the browser
    localStorage.setItem('meteor-locale', 'en')
})

before(() => {
    cy.env(['user', 'password']).then(({ user, password }) => {
        cy.request('POST', Cypress.expose('urlAuth'), { username: user, password })
            .then((response) => {
                jwtToken = response.body.accessToken
            })
    })
})
