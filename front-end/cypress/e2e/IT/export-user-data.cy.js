// Migration to the serverless METEOR: the signed-in user is told about it and downloads all his data
// (contrat/CONTRAT-EXPORT.md). The environment of the CI is built with VITE_METEOR_SERVERLESS_URL (.env.ci).
describe('User data export', () => {
    const fileName = `meteor-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`

    it('Should show the migration alert and download the data', () => {
        cy.visit('/motorDesign')

        cy.get('#migrationAlert').should('be.visible').and('contain', 'A new version of METEOR is coming')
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

    it('Should hide the migration alert until the next visit', () => {
        cy.visit('/motorDesign')
        cy.get('#migrationAlert').find('button[aria-label="Later"]').click()
        cy.get('#migrationAlert').should('not.exist')

        cy.reload()
        cy.get('#migrationAlert').should('not.exist')
    })
})
