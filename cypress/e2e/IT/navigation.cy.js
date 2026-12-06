describe('Navigation check', function() {
    it('Should open notification', function() {
        cy.visit('/demo')
        cy.get('#newsMeteorBtn')
            .click()
        cy.get('#bottomPageNews')
            .contains('What\'s new')
    })
    it('Should open meteor from menu', function() {
        cy.visit('/')
        cy.get('i#btnMeteor').click()

        cy.url().should('include', '/motorDesign')

        cy.get('input#name').should('have.value', '')
        cy.get('#throatDiameter').parent().contains('mm')
    })

    it('Should open rocket design from menu', function() {
        cy.visit('/')
        cy.get('i#btnRocket').click()

        cy.url().should('include', '/rocketDesign')
        cy.get('#noMotorAlert').should('be.visible')
    })

    it('Should open meteor from demo page', function() {
        cy.visit('/demo')
        cy.contains('Try it !').click()

        cy.url().should('include', '/motorDesign')

        cy.get('input#name').should('have.value', '')
        cy.get('#throatDiameter').parent().contains('mm')
    })

    it('Should open meteor from home page', function() {
        cy.visit('/')
        cy.get('#btnTryIt').click()

        cy.url().should('include', '/motorDesign')

        cy.get('input#name').should('have.value', '')
        cy.get('#throatDiameter').parent().contains('mm')
    })
})
