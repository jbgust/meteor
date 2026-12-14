import { generateId } from './commands.js'

// Saved motors: in the browser storage (no more motor database)
Cypress.Commands.add('mockMotorList', (motors) => {
    cy.then(() => {
        const savedMotors = motors.map(motor => ({
            id: `motor-${generateId()}`,
            name: motor.name,
            description: null,
            json: JSON.stringify(motor.config)
        }))
        localStorage.setItem('meteor.motors', JSON.stringify(savedMotors))
    })
})
