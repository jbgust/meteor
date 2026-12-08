describe('Rocket design manual', function() {
    it('Opens the manual from the rocket design screen', function() {
        cy.visit('/rocket-demo')

        cy.get('#btnRocketHelp').click()
        cy.contains('Rocket design manual')
        cy.get('#helpToc').contains('Getting started')
        cy.get('#helpToc').contains('Model and limits')
        // fin dimensions drawn on a diagram
        cy.get('#helpToc').contains('Structure').click()
        cy.get('#rocketHelpFinDiagram').should('be.visible').contains('Root chord')
        cy.get('#rocketHelpResults').contains('Stability margin')
    })

    it('Closes the manual', function() {
        cy.get('#btnCloseHelp').click()
        cy.contains('Rocket design manual').should('not.exist')
    })
})
