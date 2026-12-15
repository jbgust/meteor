import { generateId, CUSTOM_KNSU } from '../../support/commands.js'

const expectedResults = {
    motorClasss: 'G9',
    thrustTime: '10.04',
    // computed in the browser: 33.97 N, 92.36 Ns and 106.66 s with the Java backend
    maxThrust: '33.98',
    totalImpulse: '92.34',
    isp: '106.64',
    maxPressure: '9.79',
    averagePressure: '2.74',
    nozzleExitSpeed: '2.96'
}

describe('Run end burner in SI units', function() {
    it('Should submit form', function() {
        cy.createCustomKnsu()
        cy.visit('/motorDesign')

        cy.setMotorSimAdvancedConfig()

        const formDatas = {
            throatDiameter: 6,
            chamberInnerDiameter: 40,
            chamberLength: 75,
            propellantId: CUSTOM_KNSU,
            segmentLength: 70,
            outerDiameter: 30,
            holeDiameter: 10,
            holeDepth: 10
        }
        cy.fillEndBurnerForm(formDatas, 'METRIC')
    })

    it('Should check result', () => {
        cy.checkPerformanceResults(expectedResults, 'METRIC')
    })

    it('Save it and run it', () => {
        cy.saveAndRunCheck('EndBurner motor_' + generateId(), expectedResults)
    })
})
