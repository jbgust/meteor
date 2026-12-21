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

beforeEach(function() {
    // the tests check English texts, whatever the language of the browser
    localStorage.setItem('meteor-locale', 'en')
    // the motor design page displays again the motor being designed: each test starts from an empty form
    localStorage.removeItem('meteor-motor-design')
    // the production build loads Cloudflare Web Analytics: the tests must not count as visits
    cy.intercept('https://static.cloudflareinsights.com/**', { statusCode: 204, body: '' })
    cy.intercept('https://cloudflareinsights.com/**', { statusCode: 204, body: '' })
})
