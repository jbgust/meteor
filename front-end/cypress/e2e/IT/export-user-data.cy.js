// Migration to the serverless METEOR: a popup tells the visitors of the home page about it, the signed-in user gets
// the procedure at sign-in and downloads all his data (contrat/CONTRAT-EXPORT.md).
// The environment of the CI is built with VITE_METEOR_SERVERLESS_URL (.env.ci).
describe('User data export', () => {
    const fileName = `meteor-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`
    // the storage is kept from one test to the next (testIsolation: false): the popup is not shown yet in this session
    const notShownYet = { onBeforeLoad: win => win.sessionStorage.removeItem('migrationHomeDialogShown') }

    it('Should show the migration popup on the home page and download the data', () => {
        localStorage.removeItem('migrationHomeDialogHidden')
        cy.visit('/home', notShownYet)

        cy.get('#migrationHomeDialog').should('be.visible').and('contain', 'METEOR is moving')
            .and('not.contain', 'How to move your data')
        cy.get('#migrationAppLink').should('have.attr', 'href').and('match', /^https:\/\/[^/]+$/)
        cy.get('#migrationImportBtn').should('contain', 'Import into the new version')
            .and('have.attr', 'href').and('match', /\/backup$/)

        cy.get('button#migrationExportBtn').click()

        cy.readFile(`cypress/downloads/${fileName}`).then(file => {
            expect(file.format).to.eq('meteor-export')
            expect(file.version).to.eq(1)
            expect(file.source).to.eq('meteor-server')
            expect(file.exportedAt).to.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
            expect(file.propellants).to.be.an('array')
            expect(file.motors).to.be.an('array')
            expect(file.rockets).to.be.an('array')
        })
    })

    it('Should not show the migration popup of the home page with the procedure at sign-in', () => {
        localStorage.removeItem('migrationHomeDialogHidden')
        localStorage.removeItem('migrationDialogHidden')
        cy.visit('/home', {
            onBeforeLoad: win => {
                win.sessionStorage.removeItem('migrationHomeDialogShown')
                win.sessionStorage.removeItem('migrationDialogShown')
            }
        })
        cy.get('#migrationDialog').should('be.visible')
        cy.get('#migrationHomeDialog').should('not.exist')
    })

    it('Should show the migration popup to the visitors, on the home page only, until "do not show again"', () => {
        localStorage.removeItem('accessToken-1')
        localStorage.removeItem('migrationHomeDialogHidden')
        cy.visit('/learn')
        cy.get('#migrationHomeDialog').should('not.exist')

        cy.visit('/home', notShownYet)
        cy.get('#migrationHomeDialog').should('be.visible').and('contain', 'Sign in to export your data')
        cy.get('#migrationOpenBtn').should('have.attr', 'href').and('match', /^https:\/\/[^/]+$/)
        cy.get('#migrationExportBtn').should('not.exist')
        cy.get('#migrationHomeDialogClose').click()
        cy.get('#migrationHomeDialog').should('not.exist')

        // not again in the same browser session (the home page is displayed before checking or clearing the session)
        cy.reload()
        cy.get('#btnTryIt').should('be.visible')
        cy.get('#migrationHomeDialog').should('not.exist')

        // again at the next session, until the box is ticked
        cy.window().then(win => win.sessionStorage.clear())
        cy.reload()
        cy.get('#btnTryIt').should('be.visible')
        cy.get('#migrationHomeDialog').should('be.visible')
        cy.get('#migrationHomeDialog').contains('label', 'Do not show again').click()
        cy.get('#migrationHomeDialogClose').click()
        cy.get('#migrationHomeDialog').should('not.exist')
        cy.window().its('localStorage.migrationHomeDialogHidden').should('eq', 'true')
    })

    it('Should show the migration procedure once per session until "do not show again"', () => {
        localStorage.removeItem('migrationDialogHidden')
        cy.visit('/motorDesign')
        cy.get('#migrationDialog').should('be.visible').and('contain', 'How to move your data')
            .and('contain', '/backup')
        cy.get('#migrationDialogClose').click()
        cy.get('#migrationDialog').should('not.exist')

        // not again in the same browser session
        cy.reload()
        cy.get('#btnSignOut').should('be.visible')
        cy.get('#migrationDialog').should('not.exist')

        // again at the next session, until the box is ticked
        cy.window().then(win => win.sessionStorage.clear())
        cy.reload()
        cy.get('#migrationDialog').should('be.visible')
        cy.get('#migrationDialog').contains('label', 'Do not show again').click()
        cy.get('#migrationDialogClose').click()
        cy.get('#migrationDialog').should('not.exist')
        cy.window().its('localStorage.migrationDialogHidden').should('eq', 'true')
    })
})
