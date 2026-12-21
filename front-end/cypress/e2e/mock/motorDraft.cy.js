function buildComputationResult() {
    return {
        performanceResult: {
            motorDescription: 'H150',
            maxThrust: '213.14',
            totalImpulse: '220.00',
            specificImpulse: '130.00',
            maxPressure: '39.64',
            thrustTime: '1.20',
            optimalDesign: true,
            nozzleExitDiameter: '15.53',
            exitSpeedInitial: '2.66',
            averagePressure: '21.10',
            convergenceCrossSectionDiameter: 21.0,
            divergenceCrossSectionDiameter: 8.53,
            optimalNozzleExpansionRatio: '4.92',
            lowKNCorrection: false,
            grainMass: '150',
            safeKN: true,
            classPercentage: 70,
            portToThroatArea: '3.00',
            portToThroatAreaWarning: 'OK'
        },
        motorParameters: [
            { x: 0.0, y: 0.0, kn: 45.7, p: 0.0, m: 0.0 },
            { x: 0.05, y: 200.0, kn: 46.3, p: 39.2, m: 0.17 },
            { x: 0.8, y: 150.0, kn: 60.1, p: 30.1, m: 0.15 },
            { x: 1.0, y: 0.0, kn: 60.1, p: 0.0, m: 0.0 }
        ]
    }
}

function buildMotorConfig(name) {
    return {
        name: name,
        config: {
            version: 3,
            grainType: 'HOLLOW',
            extraConfig: {
                densityRatio: '0.96',
                nozzleEfficiency: 0.85,
                optimalNozzleDesign: true,
                ambiantPressureInMPa: 0.101,
                nozzleExpansionRatio: null,
                combustionEfficiencyRatio: '0.97',
                nozzleErosionInMillimeter: 0,
                erosiveBurningAreaRatioThreshold: 6,
                erosiveBurningVelocityCoefficient: 0
            },
            grainConfig: {
                outerDiameter: 28,
                coreDiameter: 10,
                segmentLength: 80,
                numberOfSegment: 2,
                outerSurface: 'INHIBITED',
                endsSurface: 'INHIBITED',
                coreSurface: 'EXPOSED'
            },
            measureUnit: 'SI',
            nozzleDesign: {
                divergenceAngle: 24,
                convergenceAngle: 60
            },
            propellantId: 'KNSB_FINE',
            chamberLength: '170',
            throatDiameter: '10',
            chamberInnerDiameter: '30'
        }
    }
}

describe('Motor design kept while navigating', function() {
    it('Displays again the motor and its results when coming back from the rocket design', function() {
        cy.visit('/motorDesign')
        cy.mockMotorList([buildMotorConfig('Draft motor')])
        cy.mockApi('POST', '/compute', buildComputationResult()).as('compute')
        cy.runSavedMotor('Draft motor')
        cy.waitMock('@compute')
        cy.get('input#motor-class').should('have.value', 'H150')
        // change not computed yet: it is kept too
        cy.get('#chamberLength').clear()
        cy.get('#chamberLength').type('180')

        cy.get('i#btnRocket').click()
        cy.url().should('include', '/rocketDesign')
        cy.get('i#btnMeteor').click()
        cy.url().should('include', '/motorDesign')

        cy.get('input#name').should('have.value', 'Draft motor')
        cy.get('#chamberLength').should('have.value', '180')
        cy.get('input#motor-class').should('be.visible').and('have.value', 'H150')
        // same session: the results are displayed again, not computed again
        cy.get('@compute').should(stub => expect(stub.calls).to.have.length(1))

        // after a reload, the store is empty: the motor is computed again
        cy.mockApi('POST', '/compute', buildComputationResult()).as('computeAfterReload')
        cy.reload()
        cy.get('input#name').should('have.value', 'Draft motor')
        cy.waitMock('@computeAfterReload').its('request.body.chamberLength').should('equal', '180')
        cy.get('input#motor-class').should('be.visible').and('have.value', 'H150')
    })

    it('Starts from an empty form with a new motor', function() {
        cy.get('#btnNewMotor').click()
        cy.get('i#btnRocket').click()
        cy.get('i#btnMeteor').click()
        cy.get('input#name').should('have.value', '')
    })
})
