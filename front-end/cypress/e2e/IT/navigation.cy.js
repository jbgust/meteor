describe('Navigation check', function() {
    it('Should open notification', function() {
        cy.visit('/demo')
        cy.get('#newsMeteorBtn')
            .click()
        cy.get('#bottomPageNews')
            .contains('What\'s new')
    })
    it('Should keep the loading bar out of the app bar layout', function() {
        // the bar is absolute: in the flow, it pushes the language, the news bell and the seasonal decoration
        cy.visit('/home?saison=christmas')
        cy.get('#routeLoading').should('have.css', 'position', 'absolute')
        cy.get('#newsMeteorBtn').then($bell => {
            const appBar = Cypress.$('.meteor-appbar')[0].getBoundingClientRect()
            expect(appBar.right - $bell[0].getBoundingClientRect().right).to.be.lessThan(40)
        })
    })
    it('Should leave free spots in the app bar for the seasonal decoration', function() {
        // the loading bar, full width even when hidden, must not be taken for an obstacle: else no free spot
        // is left and the island (on large screens) and the characters peeking from the bar never show
        cy.viewport(1400, 800)
        cy.visit('/home?saison=summer')
        cy.get('.sd-scenery--island').should('be.visible')
        cy.get('.sd-scenery--sun').should('not.exist')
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
