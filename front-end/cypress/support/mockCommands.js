import { generateId } from './commands.js'

// The application calls no server: its Axios adapter (src/modules/storage/localApi.mjs) answers from the browser,
// so cy.intercept sees nothing. Under Cypress, the adapter first asks the mocks of window.__meteorApiMocks.
// Mocks registered by cy.mockApi live until the end of the test, across cy.visit, like cy.intercept.
const mocks = []

Cypress.on('window:before:load', win => {
    win.__meteorApiMocks = mocks
})

beforeEach(() => {
    mocks.length = 0
})

function toResponse(response) {
    if (response === undefined) {
        return undefined
    }
    if (response && typeof response === 'object' && 'statusCode' in response) {
        return { status: response.statusCode, data: response.body }
    }
    return { status: 200, data: response }
}

/**
 * Same arguments as cy.intercept: a body, { statusCode, body }, or a function(req) that calls req.reply(status, body)
 * or returns nothing to let the browser answer. Yields a stub: `.as('alias')` then cy.waitMock('@alias').
 */
Cypress.Commands.add('mockApi', (method, path, response) => {
    const calls = []
    const handler = body => {
        let reply
        const req = { body, reply: (status, data) => { reply = { status, data } } }
        const result = typeof response === 'function' ? response(req) : response
        calls.push({ request: { body } })
        return reply || toResponse(result)
    }
    const stub = cy.stub().callsFake(handler)
    stub.calls = calls
    stub.consumed = 0
    mocks.push({ method: method.toUpperCase(), path, handler: stub })
    return cy.wrap(stub, { log: false })
})

/** Like cy.wait('@alias') for a cy.mockApi alias: yields the next call, { request: { body } }. */
Cypress.Commands.add('waitMock', alias => {
    return cy.get(alias).should(stub => expect(stub.calls.length).to.be.greaterThan(stub.consumed))
        .then(stub => stub.calls[stub.consumed++])
})

Cypress.Commands.add('mockMotorList', (motors) => {
    const motorResponses = motors.map(motor => {
        const motorId = generateId()
        return {
            'name': motor.name,
            'id': motorId,
            'json': JSON.stringify(motor.config),
            'description': null,
            '_links': {
                'self': {
                    'href': `/motors/${motorId}`
                }
            }
        }
    })
    cy.mockApi('GET', '/motors', {
        '_embedded': {
            'motors': motorResponses
        }
    })
})
