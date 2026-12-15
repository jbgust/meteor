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

function buildSavedRocket(id, name) {
    return {
        id,
        name,
        description: 'Saved for the test',
        rocket: {
            noseCone: { shape: 'CONICAL', length: 200, massInGram: 80 },
            bodyTube: { length: 700, diameter: 54, massInGram: 150 },
            fins: { count: 4, rootChord: 120, tipChord: 60, span: 70, sweepLength: 60, distanceFromAftEnd: 0, massInGram: 60 },
            masses: [],
            motor: {
                name: 'Saved motor', length: 250, diameter: 40, dryMassInGram: 250, propellantMassInGram: 150,
                thrustCurve: [{ timeInSecond: 0, thrustInNewton: 0 }, { timeInSecond: 0.5, thrustInNewton: 200 }, { timeInSecond: 1, thrustInNewton: 0 }]
            },
            flight: { railLengthInMeter: 1.5, launchAltitudeInMeter: 0, dragCoefficient: 0.5, parachuteDiameter: 700, parachuteDragCoefficient: 0.75, ejectionDelayInSecond: null }
        }
    }
}

describe('Rocket design', function() {
    it('Asks to open a rocket or to compute a motor first', function() {
        localStorage.removeItem('meteor-rocket-design')
        cy.visit('/rocketDesign')

        cy.get('#rocketEmptyState').contains('Start from a rocket or a motor')
        cy.get('#btnGoToMotorDesign').click()
        cy.url().should('include', '/motorDesign')
    })

    it('Creates a rocket from the empty state', function() {
        localStorage.removeItem('meteor-rocket-design')
        cy.visit('/rocketDesign')

        cy.get('#rocketEmptyState button').first().should('have.id', 'btnCreateRocketEmpty').and('contain', 'Create a rocket')
        cy.get('#btnCreateRocketEmpty').click()

        cy.get('#rocketEmptyState').should('not.exist')
        cy.get('#rocketName').contains('New rocket')
        cy.get('#rocketNoMotor').should('be.visible')
    })

    it('Creates a rocket from a saved motor of the empty state', function() {
        localStorage.removeItem('meteor-rocket-design')
        cy.visit('/rocketDesign')
        cy.mockMotorList([buildMotorConfig('Mock saved motor')])
        cy.intercept('POST', buildUrlIntercep('/compute'), buildComputationResult()).as('motorCompute')
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), buildRocketResult()).as('rocketCompute')

        cy.get('#btnMotorMenuEmpty').click()
        cy.get('#btnChooseMotorEmpty').click()
        cy.get('#rocketMotorList').contains('Mock saved motor').click()

        // the saved motor is computed as on the motor design screen
        cy.wait('@motorCompute').its('request.body').then(body => {
            expect(body.grainType).to.equal('HOLLOW')
            expect(body.outerDiameter).to.equal(28)
            expect(body.numberOfSegment).to.equal(2)
            expect(body.propellantId).to.equal('KNSB_FINE')
            expect(body).not.to.have.property('grainConfig')
        })
        cy.url().should('include', '/rocketDesign')
        cy.get('#rocketMotorInfo').contains('Mock saved motor')
        cy.get('#bodyTube-diameter').should('have.value', '40')
        cy.wait('@rocketCompute').its('request.body.motor.propellantMassInGram').should('equal', 150)
        cy.get('#result-apogee').contains('829 m')
    })

    it('Replaces the motor of the rocket by a saved motor', function() {
        cy.mockMotorList([buildMotorConfig('Mock saved motor'), buildMotorConfig('Another motor')])
        const computation = buildComputationResult()
        computation.performanceResult.grainMass = '90'
        cy.intercept('POST', buildUrlIntercep('/compute'), computation)
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), buildRocketResult()).as('rocketCompute')

        cy.get('#tabMotor').click()
        cy.get('#motor-dryMassInGram').clear()
        cy.get('#motor-dryMassInGram').type('123')
        cy.get('#btnMotorMenu').click()
        cy.get('#btnChooseMotor').click()
        cy.get('#rocketMotorList').contains('Another motor').click()

        cy.get('#motorName').contains('Another motor')
        cy.get('#propellantMass').contains('90 g')
        // the dry mass of the rocket motor is kept
        cy.get('#motor-dryMassInGram').should('have.value', '123')
        cy.get('#btnEditMotor').should('be.visible')
    })

    it('Displays the computation error of the saved motor', function() {
        cy.mockMotorList([buildMotorConfig('Broken motor')])
        cy.intercept('POST', buildUrlIntercep('/compute'), {
            statusCode: 400,
            body: { message: 'METEOR can\'t run this computation due to the following error:', detail: 'Throat diameter too large' }
        })

        cy.get('#btnMotorMenu').click()
        cy.get('#btnChooseMotor').click()
        cy.get('#rocketMotorList').contains('Broken motor').click()

        cy.contains('Computation of the motor Broken motor failed : Throat diameter too large')
        cy.get('#motorName').contains('Another motor')
    })

    it('Computes automatically the rocket with the last motor', function() {
        localStorage.removeItem('meteor-rocket-design')
        cy.visit('/motorDesign')
        cy.mockMotorList([buildMotorConfig('Mock rocket motor')])
        cy.intercept('POST', buildUrlIntercep('/compute'), buildComputationResult())
        cy.runSavedMotor('Mock rocket motor')
        cy.get('input#motor-class').should('have.value', 'H150')

        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), buildRocketResult()).as('rocketCompute')
        // the store keeps the computation: navigate with the menu, no page reload
        cy.get('i#btnRocket').click()
        cy.url().should('include', '/rocketDesign')

        // rocket proposed around the motor: chamber 30 mm + walls, chamber length + nozzle
        cy.get('#rocketMotorInfo').contains('H150')
        cy.get('#rocketProfile').should('be.visible')
        cy.get('#bodyTube-diameter').should('have.value', '40')

        // no button: computed as soon as the page is opened
        cy.wait('@rocketCompute').its('request.body').then(body => {
            expect(body.motor.propellantMassInGram).to.equal(150)
            expect(body.motor.diameter).to.equal(34)
            expect(body.motor.length).to.equal(200)
            expect(body.motor.thrustCurve).to.have.length(4)
            expect(body.motor).not.to.have.property('name')
            expect(body.bodyTube.diameter).to.equal(40)
            expect(body.flight.ejectionDelayInSecond).to.equal(3)
            expect(body.flight.railLengthInMeter).to.equal(2)
            expect(body.flight.deploymentEvent).to.equal('BURNOUT')
        })

        cy.get('#result-stabilityMargin').contains('1.95 cal')
        cy.get('#result-status').contains('Stable')
        cy.get('#result-apogee').contains('829 m')
        cy.get('#result-maxVelocity').contains('180.9 m/s')
        cy.get('#cgMarker').should('exist')
        cy.get('#cpMarker').should('exist')
        cy.get('#rocket-flight-chart').should('be.visible')
        cy.get('#rocketWarnings').should('not.exist')

        cy.get('#tabMotor').click()
        cy.get('#propellantMass').contains('150 g')
    })

    it('Computes again and displays the warnings after a change', function() {
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), buildRocketResult(['UNSTABLE', 'HIGH_LANDING_VELOCITY'])).as('rocketCompute')
        cy.get('#tabStructure').click()
        cy.get('#fins-span').clear()
        cy.get('#fins-span').type('20')

        cy.wait('@rocketCompute').its('request.body.fins.span').should('equal', 20)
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
        cy.get('#fins-span').type('5')

        cy.get('#rocketError').contains('Fin count should be between 3 and 8')
    })

    it('Saves the rocket', function() {
        cy.intercept('POST', buildUrlIntercep('/rockets'), req => {
            req.reply(201, { id: 'b1f8a52c-0000-4d7a-9f3b-2a6c8e4d1f70', name: req.body.name, description: req.body.description, rocket: req.body.rocket })
        }).as('saveRocket')
        cy.get('#rocketName').contains('not saved')
        cy.get('#btnSaveRocket').click()
        cy.get('#rocketNameInput').type('My first rocket')
        cy.get('#btnConfirmSaveRocket').click()

        cy.wait('@saveRocket').its('request.body').then(body => {
            expect(body.name).to.equal('My first rocket')
            expect(body.rocket.motor.name).to.equal('H150')
            expect(body.rocket.motor.thrustCurve).to.have.length(4)
        })
        cy.contains('Rocket saved')
        cy.get('#rocketName').contains('My first rocket')
        cy.get('#rocketName').should('not.contain', 'not saved')
    })

    it('Opens a saved rocket', function() {
        cy.intercept('GET', buildUrlIntercep('/rockets'), [buildSavedRocket('1', 'Saved rocket')])
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), buildRocketResult()).as('rocketCompute')
        cy.get('#btnOpenRocket').click()
        cy.get('#rocketList').contains('Saved rocket').click()

        cy.get('#rocketName').contains('Saved rocket')
        cy.get('#rocketMotorInfo').contains('Saved motor')
        cy.get('#bodyTube-diameter').should('have.value', '54')
        cy.wait('@rocketCompute').its('request.body.fins.count').should('equal', 4)
    })
})
