import { generateId, CUSTOM_KNSU } from '../../support/commands.js'

// calibrated with the custom KNSU propellant (CUSTOM_KNSU), not the native KNSU, with the current star grain
// computation (no more limit of calculation lines)
const expectedResults = {
    motorClasss: 'H195',
    thrustTime: '1.03',
    maxThrust: '277.09',
    totalImpulse: '199.96',
    isp: '123.20',
    maxPressure: '26.15',
    averagePressure: '19.90',
    nozzleExitSpeed: '2.96'
}

describe('Run Star in SI units', function() {
    it('Should submit form', function() {
        cy.createCustomKnsu()
        cy.visit('/motorDesign')

        cy.setMotorSimAdvancedConfig()

        const formDatas = {
            throatDiameter: 10,
            chamberInnerDiameter: 40,
            chamberLength: 150,
            propellantId: CUSTOM_KNSU,
            segmentLength: 70,
            numberOfSegment: 2,
            outerDiameter: 30,
            innerDiameter: 5,
            pointDiameter: 15,
            pointCount: 5,
            endsSurface: 'Exposed'
        }

        cy.fillStarForm(formDatas, 'METRIC')

        // Le calcul peut mettre plus de temps que le timeout sur la CI.
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(5000)
    })

    it('Should check result', () => {
        cy.checkPerformanceResults(expectedResults, 'METRIC')
    })

    it('Save it and run it', () => {
        cy.saveAndRunCheck('Star motor_' + generateId(), expectedResults)
    })
})
