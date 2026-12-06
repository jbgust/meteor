import { buildUrlIntercep } from '../../support/commands.js'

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

function buildRocketResult(warnings = []) {
    return {
        stability: {
            totalLength: 750.0,
            liftoffMassInGram: 820.0,
            burnoutMassInGram: 670.0,
            cp: 587.27,
            liftoffCg: 482.05,
            burnoutCg: 450.05,
            stabilityMargin: 1.95,
            burnoutStabilityMargin: 2.54,
            normalForceCoefficient: 13.16,
            status: 'STABLE'
        },
        flight: {
            apogee: 828.82,
            timeToApogee: 11.77,
            maxVelocity: 180.86,
            maxMach: 0.53,
            maxAcceleration: 235.55,
            railExitVelocity: 26.3,
            burnoutTime: 1.0,
            burnoutAltitude: 102.51,
            optimalEjectionDelay: 10.77,
            ejectionDelay: 10.77,
            deploymentAltitude: 828.82,
            deploymentVelocity: 0.06,
            groundHitVelocity: 6.08,
            flightTime: 145.74,
            trajectory: [
                { time: 0, altitude: 0, velocity: 0, acceleration: 0 },
                { time: 1, altitude: 102.5, velocity: 180.9, acceleration: 150 },
                { time: 11.77, altitude: 828.8, velocity: 0, acceleration: -9.8 },
                { time: 145.74, altitude: 0, velocity: -6.08, acceleration: 0 }
            ]
        },
        warnings
    }
}

describe('Rocket design', function() {
    it('Asks to compute a motor first', function() {
        cy.visit('/rocketDesign')

        cy.get('#noMotorAlert').contains('Run a motor computation in Motor design first')
        cy.get('#btnGoToMotorDesign').click()
        cy.url().should('include', '/motorDesign')
    })

    it('Computes the rocket with the last motor', function() {
        cy.visit('/motorDesign')
        cy.mockMotorList([buildMotorConfig('Mock rocket motor')])
        cy.intercept('POST', buildUrlIntercep('/compute'), buildComputationResult())
        cy.runSavedMotor('Mock rocket motor')
        cy.contains('H150')

        // the store keeps the computation: navigate with the menu, no page reload
        cy.get('i#btnRocket').click()
        cy.url().should('include', '/rocketDesign')

        // rocket proposed around the motor: chamber 30 mm + walls, chamber length + nozzle
        cy.get('#rocketMotorInfo').contains('H150')
        cy.get('#propellantMass').contains('150 g')
        cy.get('#rocketProfile').should('be.visible')
        cy.get('#bodyTube-diameter').should('have.value', '40')

        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), buildRocketResult()).as('rocketCompute')
        cy.get('#btnComputeRocket').click()

        cy.wait('@rocketCompute').its('request.body').then(body => {
            expect(body.motor.propellantMassInGram).to.equal(150)
            expect(body.motor.diameter).to.equal(34)
            expect(body.motor.length).to.equal(200)
            expect(body.motor.thrustCurve).to.have.length(4)
            expect(body.bodyTube.diameter).to.equal(40)
            expect(body.flight.ejectionDelayInSecond).to.equal(null)
        })

        cy.get('#result-stabilityMargin').contains('1.95 cal')
        cy.get('#result-status').contains('Stable')
        cy.get('#result-apogee').contains('829 m')
        cy.get('#result-maxVelocity').contains('180.9 m/s')
        cy.get('#cgMarker').should('exist')
        cy.get('#cpMarker').should('exist')
        cy.get('#rocket-flight-chart').should('be.visible')
        cy.get('#rocketWarnings').should('not.exist')
    })

    it('Displays the warnings', function() {
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), buildRocketResult(['UNSTABLE', 'HIGH_LANDING_VELOCITY']))
        cy.get('#btnComputeRocket').click()

        cy.get('#rocketWarnings').contains('The rocket is unstable')
        cy.get('#rocketWarnings').contains('The landing velocity is above 7 m/s')
    })

    it('Displays the computation error', function() {
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), {
            statusCode: 400,
            body: {
                message: 'METEOR can\'t run this rocket computation due to the following error:',
                detail: 'Fin count should be between 3 and 8'
            }
        })
        cy.get('#btnComputeRocket').click()

        cy.get('#rocketError').contains('Fin count should be between 3 and 8')
    })
})
