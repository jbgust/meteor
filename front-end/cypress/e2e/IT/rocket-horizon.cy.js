import { buildUrlIntercep, generateId } from '../../support/commands.js'

// Rocket "Horizon" (backend: openrocket/horizon.ork) with the motor "Moteur Meteor V3", as in the dev data
// (backend: src/main/resources/data-mysql.sql). The motor is created here: the dev motor belongs to dev@meteor.fr.
const rocketName = 'Horizon_' + generateId()

const meteorV3Motor = {
    name: 'MeteorV3_' + generateId(),
    throatDiameter: 6,
    outerDiameter: 27.5,
    coreDiameter: 14.1,
    segmentLength: 80.5,
    numberOfSegment: 1,
    endsSurface: 'Inhibited',
    coreSurface: 'Exposed',
    outerSurface: 'Inhibited',
    propellantId: 'Sorbitol (KNSB - oxidizer lightly milled)',
    chamberInnerDiameter: 28,
    chamberLength: 81
}

const meteorV3AdvancedConfig = {
    densityRatio: 0.9529,
    nozzleErosionInMillimeter: 1,
    combustionEfficiencyRatio: 0.9,
    nozzleExpansionRatio: 3.95
}

const horizon = {
    noseCone: { length: 100, massInGram: 25 },
    bodyTube: { length: 810, diameter: 50, massInGram: 378 },
    fins: { count: 3, rootChord: 94.5, tipChord: 45, span: 49.5, sweepLength: 49.5, distanceFromAftEnd: 0, massInGram: 0, thickness: 3 },
    masses: [
        { name: 'Parachute', massInGram: 86, position: 265 },
        { name: 'Support parachute', massInGram: 26.6, position: 362.5 },
        { name: 'SEP', massInGram: 92, position: 720 }
    ],
    motor: { length: 155, diameter: 32, dryMassInGram: 93 },
    flight: {
        railLengthInMeter: 2,
        launchAltitudeInMeter: 0,
        dragCoefficient: 0.5,
        parachuteDiameter: 600,
        parachuteDragCoefficient: 0.8,
        ejectionDelayInSecond: 3
    }
}

function setField(id, value) {
    cy.get(`input#${id}`).clear()
    cy.get(`input#${id}`).type(String(value))
}

function setFields(prefix, values) {
    Object.entries(values).forEach(([key, value]) => setField(`${prefix}-${key}`, value))
}

function setMeteorV3AdvancedConfig() {
    cy.get('#btnAdvancedSettings').click()
    setField('densityRatio', meteorV3AdvancedConfig.densityRatio)
    setField('nozzleErosionInMillimeter', meteorV3AdvancedConfig.nozzleErosionInMillimeter)
    setField('combustionEfficiencyRatio', meteorV3AdvancedConfig.combustionEfficiencyRatio)
    cy.get('label').contains('Optimal nozzle design').click()
    setField('nozzleExpansionRatio', meteorV3AdvancedConfig.nozzleExpansionRatio)
    cy.contains('Advanced settings').parent().contains('Save').click()
}

describe('Rocket Horizon with the Meteor V3 motor', () => {
    it('Computes the Meteor V3 motor', () => {
        localStorage.removeItem('meteor-rocket-design')
        cy.visit('/motorDesign')
        // advanced settings in mm: nozzle erosion
        cy.contains('METRIC').click()

        setMeteorV3AdvancedConfig()
        cy.fillForm(meteorV3Motor, 'METRIC')

        cy.get('input#motor-class').should('have.value', 'F54')
    })

    it('Creates the Horizon rocket around the motor', () => {
        // the store keeps the computation: navigate with the menu, no page reload
        cy.get('i#btnRocket').click()
        cy.url().should('include', '/rocketDesign')
        cy.get('#rocketMotorInfo').contains('F54')

        cy.get('#tabStructure').click()
        // nose cone shape: OGIVE, the default one
        setFields('noseCone', horizon.noseCone)
        setFields('bodyTube', horizon.bodyTube)
        setFields('fins', horizon.fins)

        // the proposed rocket has one mass: replaced by the Horizon ones
        cy.get('#btnAddMass').click()
        cy.get('#btnAddMass').click()
        horizon.masses.forEach((mass, index) => {
            setField(`mass-name-${index}`, mass.name)
            setField(`mass-mass-${index}`, mass.massInGram)
            setField(`mass-position-${index}`, mass.position)
        })

        cy.get('#tabMotor').click()
        setFields('motor', horizon.motor)

        // computed again after each change: the last computation must have every Horizon value
        let lastCompute = null
        cy.intercept('POST', buildUrlIntercep('/rocket/compute'), req => {
            req.continue(res => {
                lastCompute = { body: req.body, statusCode: res.statusCode }
            })
        })
        cy.get('#tabFlight').click()
        cy.get('#deploymentBurnout').click()
        setFields('flight', horizon.flight)

        cy.wrap(null).should(() => {
            expect(lastCompute, 'rocket computation').not.to.equal(null)
            const body = lastCompute.body
            expect(body.noseCone).to.deep.equal({ shape: 'OGIVE', ...horizon.noseCone })
            expect(body.bodyTube).to.deep.equal(horizon.bodyTube)
            // cross section left to its default value
            expect(body.fins).to.deep.equal({ ...horizon.fins, crossSection: 'SQUARE' })
            expect(body.masses).to.deep.equal(horizon.masses)
            expect(body.motor).to.include(horizon.motor)
            expect(body.motor.thrustCurve).to.have.length.greaterThan(2)
            expect(body.flight).to.deep.equal({ ...horizon.flight, deploymentEvent: 'BURNOUT' })
            expect(lastCompute.statusCode).to.equal(200)
        })

        cy.get('#rocketError').should('not.exist')
        cy.get('#result-status').contains('Stable')
        cy.get('#result-apogee').contains(' m')
        cy.get('#rocket-flight-chart').should('be.visible')
    })

    it('Saves the Horizon rocket', () => {
        cy.get('#btnSaveRocket').click()
        cy.get('#rocketNameInput').type(rocketName)
        cy.get('#btnConfirmSaveRocket').click()

        cy.contains('Rocket saved')
        cy.get('#rocketName').contains(rocketName)
    })

    it('Opens then deletes the saved rocket', () => {
        cy.get('#btnOpenRocket').click()
        cy.get('#rocketList').contains('tr', rocketName).click()
        cy.get('#rocketName').contains(rocketName)
        cy.get('#bodyTube-diameter').should('have.value', '50')

        cy.get('#btnOpenRocket').click()
        cy.get('#rocketList').contains('tr', rocketName).find('button').eq(1).click()
        cy.get('#btnConfirmDeleteRocket').click()
        cy.get('#rocketList').should('not.contain', rocketName)
    })
})
