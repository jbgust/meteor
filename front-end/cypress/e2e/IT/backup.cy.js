// Backup page: the data only lives in the browser (IndexedDB), the backup file is the only way to keep it.
// Import two example files, check the data survives a reload, export it, delete everything, then import
// the exported file again.
// The browser database is shared by all the specs (testIsolation: false): the spec empties it first, and at the end.

const counts = (motors, propellants, rockets) => {
    cy.get('#backupCounts strong').should($strong => {
        expect($strong.toArray().map(element => element.textContent.trim())).to.deep.equal(
            [String(motors), String(propellants), String(rockets)])
    })
}

const clearAll = () => {
    cy.get('#btnClearStorage').click()
    cy.get('#btnConfirmClear').click()
    counts(0, 0, 0)
}

const importFile = path => cy.get('#importFile').selectFile(path, { force: true })

// same name as backupFileName() in src/modules/storage/backup.mjs
const exportedFile = () => `${Cypress.config('downloadsFolder')}/meteor-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`

describe('Backup', () => {
    it('Should start with an empty browser database', () => {
        cy.visit('/backup')
        // data left by the previous specs
        cy.get('#btnClearStorage').then($button => {
            if (!$button.is(':disabled')) {
                clearAll()
            }
        })
        counts(0, 0, 0)
        cy.get('#btnExport').should('be.disabled')
        cy.get('#btnClearStorage').should('be.disabled')
    })

    it('Should import backup files', () => {
        importFile('cypress/fixtures/backup-horizon.json')
        cy.get('#importResult').should('contain', 'Import done: 1 motor, 0 propellants and 1 rocket.')
        counts(1, 0, 1)

        importFile('cypress/fixtures/backup-custom-propellant.json')
        cy.get('#importResult').should('contain', 'Import done: 1 motor, 1 propellant and 0 rockets.')
            .and('not.contain', 'Custom propellant not found')
        counts(2, 1, 1)
        cy.get('#importError').should('not.exist')
    })

    it('Should keep the imported data after a reload', () => {
        cy.reload()
        counts(2, 1, 1)
        cy.get('#btnExport').should('not.be.disabled')
    })

    it('Should refuse a file that is not a backup', () => {
        importFile({ contents: Cypress.Buffer.from('{"hello": "world"}'), fileName: 'other.json', mimeType: 'application/json' })
        cy.get('#importError').should('contain', 'This file is not a METEOR backup.')
        counts(2, 1, 1)
    })

    it('Should export all the data', () => {
        cy.get('#btnExport').click()
        cy.readFile(exportedFile()).then(backup => {
            expect(backup.format).to.equal('meteor-export')
            expect(backup.version).to.equal(1)
            expect(backup.motors.map(motor => motor.name)).to.deep.equal(['Meteor V3', 'Meteor V3 KNDX'])
            expect(backup.propellants.map(propellant => propellant.name)).to.deep.equal(['KNDX personnalisé (5 plages)'])
            expect(backup.rockets.map(rocket => rocket.name)).to.deep.equal(['Horizon'])
            // the links between the items are kept: Horizon flies Meteor V3, Meteor V3 KNDX burns the custom propellant
            const [meteorV3, meteorV3Kndx] = backup.motors
            expect(backup.rockets[0].rocket.motor.motorId).to.equal(meteorV3.id)
            expect(meteorV3Kndx.motor.propellantId).to.equal(backup.propellants[0].id)
        })
    })

    it('Should delete all the data, even after a reload', () => {
        clearAll()
        cy.reload()
        counts(0, 0, 0)
        cy.get('#btnExport').should('be.disabled')
    })

    it('Should restore the exported file', () => {
        importFile(exportedFile())
        cy.get('#importResult').should('contain', 'Import done: 2 motors, 1 propellant and 1 rocket.')
            .and('not.contain', 'renamed')
            .and('not.contain', 'Custom propellant not found')
        counts(2, 1, 1)
        cy.reload()
        counts(2, 1, 1)
    })

    // the next specs do not expect these motors and this rocket
    after(() => {
        cy.visit('/backup')
        cy.get('#btnClearStorage').then($button => {
            if (!$button.is(':disabled')) {
                clearAll()
            }
        })
    })
})
