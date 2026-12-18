// Export reminder: changes not exported for 7 days show a reminder, which exports or is put off.
const UNSAVED_SINCE = 'meteor-unsaved-since'
const SNOOZED_UNTIL = 'meteor-backup-reminder-snoozed-until'
const LAST_EXPORT = 'meteor-last-export'
const daysAgo = days => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

describe('Export reminder', function() {
    beforeEach(function() {
        localStorage.removeItem(SNOOZED_UNTIL)
        localStorage.removeItem(LAST_EXPORT)
    })
    after(function() {
        localStorage.removeItem(UNSAVED_SINCE)
        localStorage.removeItem(SNOOZED_UNTIL)
        localStorage.removeItem(LAST_EXPORT)
    })

    it('Should not remind recent changes', function() {
        localStorage.setItem(UNSAVED_SINCE, daysAgo(2))
        cy.visit('/home')
        cy.get('#btnBackup').should('be.visible')
        cy.get('#backupReminder .v-snackbar__wrapper').should('not.exist')
    })

    it('Should put off the reminder', function() {
        localStorage.setItem(UNSAVED_SINCE, daysAgo(8))
        cy.visit('/home')
        cy.get('#backupReminder').contains('only saved in this browser')
        cy.get('#btnReminderLater').click()
        cy.get('#backupReminder .v-snackbar__wrapper').should('not.exist')
        cy.reload()
        cy.get('#btnBackup').should('be.visible')
        cy.get('#backupReminder .v-snackbar__wrapper').should('not.exist')
    })

    it('Should export from the reminder', function() {
        localStorage.setItem(UNSAVED_SINCE, daysAgo(8))
        cy.visit('/backup')
        cy.get('#lastExport').contains('No export from this browser yet.')
        cy.get('#btnReminderExport').click()
        cy.get('#backupReminder .v-snackbar__wrapper').should('not.exist')
        cy.readFile(`cypress/downloads/meteor-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`)
            .its('format').should('equal', 'meteor-export')
        cy.window().then(win => expect(win.localStorage.getItem(UNSAVED_SINCE)).to.equal(null))
        cy.reload()
        cy.get('#lastExport').contains('Last export:')
        cy.get('#storagePersistence').should('be.visible')
    })
})
