describe('Testing demo page', function() {

    it('Should display demo', function() {
        cy.visit('/')
        cy.contains('View demo').click()

        cy.url().should('include', '/demo')

        cy.get('#throatDiameter').parent().contains('mm')

        cy.get('input#name').should('have.value', 'Demo')
    })

})
