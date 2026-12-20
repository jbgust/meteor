import { buildUrlIntercep } from '../../support/commands.js'

// the frontend only reads the claims of the token: the server checks the ADMIN role of the real token
function buildJwt(claims) {
    const encode = (json) => btoa(JSON.stringify(json)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
    const exp = Math.floor(Date.now() / 1000) + 3600
    return `${encode({ alg: 'HS512' })}.${encode({ sub: 'admin@meteor.fr', exp, ...claims })}.signature`
}

const END_DATE = '2099-03-31'
const status = { total: 120, remaining: 80 }
const mail = {
    subject: 'METEOR is moving / METEOR déménage / METEOR se muda / METEOR si trasferisce',
    html: '<html><body><div lang="en"><h2>METEOR is moving</h2><p>March 31, 2099</p></div></body></html>'
}

describe('Migration mail admin page', function() {
    beforeEach(function() {
        // the most recent intercept wins: the preview is declared after the progress, whose URL it contains
        cy.intercept('GET', buildUrlIntercep('/admin/migration-mail'), { body: status }).as('getStatus')
        cy.intercept('GET', `${buildUrlIntercep('/admin/migration-mail/preview')}*`, { body: mail }).as('getPreview')
    })

    it('Is reserved to admins', function() {
        localStorage.setItem('accessToken-1', buildJwt({ admin: false }))
        cy.visit('/admin/migration')

        cy.location('pathname').should('eq', '/home')
    })

    it('Asks for the end of service date before showing the mail', function() {
        localStorage.setItem('accessToken-1', buildJwt({ admin: true }))
        localStorage.removeItem('migrationMailEndDate')
        cy.visit('/admin/migration')
        cy.wait('@getStatus')

        cy.get('#migrationMailProgress').contains('40 sent out of 120 accounts')
        cy.get('#migrationMailRemaining').contains('80 accounts still to notify')
        cy.get('#migrationMailEndDateMissing').should('be.visible')
        cy.get('#migrationMailSendBatch').should('not.exist')
        cy.get('#migrationMailPreview').should('not.exist')
    })

    it('Shows the mail for the end of service date', function() {
        cy.get('#migrationMailEndDate').type(END_DATE)

        cy.wait('@getPreview').its('request.query').should('deep.equal', { endDate: END_DATE })
        cy.get('#migrationMailEndDateMissing').should('not.exist')
        cy.get('#migrationMailSubject').contains(mail.subject)
        cy.get('#migrationMailPreview').should('have.attr', 'srcdoc', mail.html)
    })

    it('Sends a test mail', function() {
        cy.intercept('POST', buildUrlIntercep('/admin/migration-mail/test'), { statusCode: 204 }).as('sendTest')

        cy.get('#migrationMailTestReceiver').type('admin@meteor.fr')
        cy.get('#migrationMailSendTest').click()

        cy.wait('@sendTest').its('request.body').should('deep.equal', { receiver: 'admin@meteor.fr', endDate: END_DATE })
        cy.get('#migrationMailTestSent').contains('Test sent to admin@meteor.fr')
    })

    it('Sends the next batch after a confirmation', function() {
        cy.intercept('POST', buildUrlIntercep('/admin/migration-mail/send'), { body: { sent: 18, failed: 1, invalidAddress: 1, remaining: 61 } }).as('sendBatch')

        cy.get('#migrationMailSendBatch').click()
        cy.get('#migrationMailConfirm').contains('The mail will be sent to 20 user(s), with the end of service date March 31, 2099')
        cy.get('#migrationMailConfirmSend').click()

        cy.wait('@sendBatch').its('request.body').should('deep.equal', { batchSize: 20, endDate: END_DATE })
        cy.get('#migrationMailLastBatch').contains('18 mail(s) sent.')
        cy.get('#migrationMailLastBatch').contains('1 mail(s) failed')
        cy.get('#migrationMailLastBatch').contains('1 invalid address(es)')
        cy.get('#migrationMailRemaining').contains('61 accounts still to notify')
    })

    it('Keeps the end of service date after a reload', function() {
        // the support file puts back the token of the test user before each test
        localStorage.setItem('accessToken-1', buildJwt({ admin: true }))
        cy.reload()

        cy.get('#migrationMailEndDate').should('have.value', END_DATE)
        cy.wait('@getPreview')
        cy.get('#migrationMailPreview').should('exist')
    })
})
