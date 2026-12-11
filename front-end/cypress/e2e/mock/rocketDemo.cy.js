import { buildUrlIntercep } from '../../support/commands.js'

describe('Rocket design demo', function() {
    it('Presents the rocket design module on the home page', function() {
        cy.visit('/home')

        cy.get('#homeRocket').scrollIntoView()
        cy.get('#homeRocket').contains('Rocket design')
        cy.get('#homeRocket').contains('Coming soon')
        // Horizon, drawn as in the rocket design screen
        cy.get('#homeRocketProfile').should('be.visible')
        cy.get('#homeRocketProfile #homeCgMarker').should('exist')
        cy.get('#homeRocketProfile #homeCpMarker').should('exist')
    })

    it('Opens the demo without the backend', function() {
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), cy.spy().as('rocketCompute'))
        localStorage.removeItem('meteor-rocket-design')

        cy.get('#btnRocketDemo').click()
        cy.url().should('include', '/rocket-demo')

        cy.get('#rocketDemoBanner').contains('Coming soon')
        cy.get('#rocketName').contains('Horizon')
        cy.get('#rocketProfile').should('be.visible')
        cy.get('#result-stabilityMargin').contains('2.46 cal')
        cy.get('#result-status').contains('Stable')
        cy.get('#result-apogee').contains('282 m')
        cy.get('#rocket-flight-chart').should('be.visible')

        // read only: no save, no change
        cy.get('#btnSaveRocket').should('not.exist')
        cy.get('#btnAddMass').should('not.exist')
        cy.get('#bodyTube-length').should('have.attr', 'readonly')

        cy.get('#tabFlight').click()
        cy.get('#deploymentApogee').should('have.class', 'v-btn--active')
        cy.get('#flight-ejectionDelayInSecond').should('have.value', '3')

        // masses: each percentage stays on one line, even in a narrow column
        cy.viewport(960, 800)
        cy.get('#massResult .mass-percent').each(cell => {
            const range = cell[0].ownerDocument.createRange()
            range.selectNodeContents(cell[0])
            // one rectangle per rendered line
            const lines = new Set([...range.getClientRects()].map(rect => Math.round(rect.top)))
            expect(lines.size, cell.text()).to.equal(1)
        })
        cy.viewport(1000, 660)

        cy.get('@rocketCompute').should('not.have.been.called')
        // the demo doesn't replace the rocket being designed
        cy.window().then(win => expect(win.localStorage.getItem('meteor-rocket-design')).to.equal(null))
    })
})
