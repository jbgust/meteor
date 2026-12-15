package com.rocketmotordesign.rocket.request;

import java.util.List;

/**
 * Single stage rocket: nose cone + body tube + one fin set + additional masses + motor.
 * Lengths in millimeters, masses in grams, positions measured from the nose tip.
 * The motor aft end is flush with the body tube aft end.
 */
public record RocketComputationRequest(
        NoseCone noseCone,
        BodyTube bodyTube,
        FinSet fins,
        List<MassComponent> masses,
        RocketMotor motor,
        Flight flight) {

    public record NoseCone(NoseConeShape shape, double length, double massInGram) {
    }

    /**
     * @param diameter outer diameter of the tube (reference diameter of the rocket)
     */
    public record BodyTube(double length, double diameter, double massInGram) {
    }

    /**
     * Trapezoidal fins.
     * @param sweepLength axial distance between the leading edge at the root and at the tip
     * @param distanceFromAftEnd axial distance between the trailing edge at the root and the body tube aft end
     * @param massInGram mass of the whole fin set
     * @param thickness fin thickness, null when unknown (the fin wave drag is then not computed)
     * @param crossSection fin cross section, square when null
     */
    public record FinSet(int count, double rootChord, double tipChord, double span, double sweepLength,
                         double distanceFromAftEnd, double massInGram, Double thickness, FinCrossSection crossSection) {

        public FinSet(int count, double rootChord, double tipChord, double span, double sweepLength,
                      double distanceFromAftEnd, double massInGram) {
            this(count, rootChord, tipChord, span, sweepLength, distanceFromAftEnd, massInGram, null, null);
        }

        public FinCrossSection crossSection() {
            return crossSection != null ? crossSection : FinCrossSection.SQUARE;
        }
    }

    /**
     * @param position position of the mass CG from the nose tip
     */
    public record MassComponent(String name, double massInGram, double position) {
    }

    public record RocketMotor(double length, double diameter, double dryMassInGram, double propellantMassInGram,
                              List<ThrustPoint> thrustCurve) {
    }

    public record ThrustPoint(double timeInSecond, double thrustInNewton) {
    }

    /**
     * @param railLengthInMeter launch rail length
     * @param launchAltitudeInMeter launch site altitude (ISA atmosphere)
     * @param dragCoefficient drag coefficient of the rocket
     * @param parachuteDiameter parachute diameter in millimeters, null or 0 when there is no parachute
     * @param parachuteDragCoefficient parachute drag coefficient
     * @param ejectionDelayInSecond delay between the deployment event and parachute deployment, null to deploy at apogee
     * @param deploymentEvent event from which the ejection delay is counted, burnout when null
     */
    public record Flight(double railLengthInMeter, double launchAltitudeInMeter, double dragCoefficient,
                         Double parachuteDiameter, double parachuteDragCoefficient, Double ejectionDelayInSecond,
                         DeploymentEvent deploymentEvent) {

        public Flight(double railLengthInMeter, double launchAltitudeInMeter, double dragCoefficient,
                      Double parachuteDiameter, double parachuteDragCoefficient, Double ejectionDelayInSecond) {
            this(railLengthInMeter, launchAltitudeInMeter, dragCoefficient, parachuteDiameter, parachuteDragCoefficient,
                    ejectionDelayInSecond, DeploymentEvent.BURNOUT);
        }

        public DeploymentEvent deploymentEvent() {
            return deploymentEvent != null ? deploymentEvent : DeploymentEvent.BURNOUT;
        }
    }
}
