package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.BodyTube;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.Flight;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.MassComponent;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.RocketMotor;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;
import com.rocketmotordesign.rocket.response.FlightResult;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import com.rocketmotordesign.rocket.response.RocketWarning;
import com.rocketmotordesign.rocket.response.StabilityResult;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Rocket design: static stability (Barrowman) and vertical flight simulation with the motor designed in METEOR.
 */
@Service
public class RocketService {

    static final double MIN_RAIL_EXIT_VELOCITY = 15;
    static final double MAX_DEPLOYMENT_VELOCITY = 20;
    static final double MAX_LANDING_VELOCITY = 7;
    static final double MAX_SUBSONIC_MACH = DragModel.SUBSONIC_LIMIT_MACH;
    static final double SONIC_MACH = 1;
    static final int MAX_THRUST_POINTS = 5000;
    private static final double MAX_LENGTH = 10000;
    private static final double MAX_MASS = 100000;
    private static final double MAX_FIN_THICKNESS = 50;

    private final StabilityCalculator stabilityCalculator;
    private final FlightSimulator flightSimulator;

    public RocketService(StabilityCalculator stabilityCalculator, FlightSimulator flightSimulator) {
        this.stabilityCalculator = stabilityCalculator;
        this.flightSimulator = flightSimulator;
    }

    public RocketComputationResponse compute(RocketComputationRequest rocket) {
        validate(rocket);

        List<RocketWarning> warnings = new ArrayList<>();
        StabilityResult stability = stabilityCalculator.compute(rocket);
        if (stability.status() == StabilityResult.Status.UNSTABLE) {
            warnings.add(RocketWarning.UNSTABLE);
        } else if (stability.status() == StabilityResult.Status.OVERSTABLE) {
            warnings.add(RocketWarning.OVERSTABLE);
        }

        Flight flight = rocket.flight();
        double referenceArea = Math.PI * Math.pow(rocket.bodyTube().diameter() / 1000, 2) / 4;
        boolean hasParachute = flight.parachuteDiameter() != null && flight.parachuteDiameter() > 0;
        double parachuteDragArea = hasParachute
                ? flight.parachuteDragCoefficient() * Math.PI * Math.pow(flight.parachuteDiameter() / 1000, 2) / 4
                : 0;

        FlightResult flightResult = flightSimulator.simulate(
                new FlightSimulator.Motor(rocket.motor().thrustCurve(), rocket.motor().propellantMassInGram() / 1000),
                stability.liftoffMassInGram() / 1000,
                referenceArea,
                DragModel.withMachEffects(flight.dragCoefficient(), rocket.noseCone().length(), rocket.bodyTube().diameter(),
                        rocket.fins()),
                flight.railLengthInMeter(),
                flight.launchAltitudeInMeter(),
                parachuteDragArea,
                flight.ejectionDelayInSecond(),
                flight.deploymentEvent());

        if (flightResult == null) {
            warnings.add(RocketWarning.NO_LIFTOFF);
        } else {
            addFlightWarnings(flightResult, hasParachute, warnings);
        }

        return new RocketComputationResponse(stability, flightResult, warnings);
    }

    private static void addFlightWarnings(FlightResult flight, boolean hasParachute, List<RocketWarning> warnings) {
        if (flight.railExitVelocity() < MIN_RAIL_EXIT_VELOCITY) {
            warnings.add(RocketWarning.LOW_RAIL_EXIT_VELOCITY);
        }
        if (!hasParachute) {
            warnings.add(RocketWarning.NO_PARACHUTE);
        } else if (flight.deploymentAltitude() == null) {
            warnings.add(RocketWarning.DEPLOYMENT_AFTER_LANDING);
        } else if (flight.deploymentVelocity() > MAX_DEPLOYMENT_VELOCITY) {
            warnings.add(RocketWarning.HIGH_DEPLOYMENT_VELOCITY);
        }
        if (flight.groundHitVelocity() > MAX_LANDING_VELOCITY) {
            warnings.add(RocketWarning.HIGH_LANDING_VELOCITY);
        }
        if (flight.maxMach() > MAX_SUBSONIC_MACH) {
            warnings.add(RocketWarning.TRANSONIC);
        }
        if (flight.maxMach() > SONIC_MACH) {
            warnings.add(RocketWarning.SUPERSONIC);
        }
    }

    private static void validate(RocketComputationRequest rocket) {
        NoseCone noseCone = required(rocket.noseCone(), "Nose cone");
        BodyTube bodyTube = required(rocket.bodyTube(), "Body tube");
        FinSet fins = required(rocket.fins(), "Fins");
        RocketMotor motor = required(rocket.motor(), "Motor");
        Flight flight = required(rocket.flight(), "Flight configuration");

        required(noseCone.shape(), "Nose cone shape");
        checkLength(noseCone.length(), "Nose cone length");
        checkMass(noseCone.massInGram(), "Nose cone mass");

        checkLength(bodyTube.length(), "Body tube length");
        checkLength(bodyTube.diameter(), "Body tube diameter");
        checkMass(bodyTube.massInGram(), "Body tube mass");

        if (fins.count() < 3 || fins.count() > 8) {
            throw new InvalidRocketDesignException("Fin count should be between 3 and 8");
        }
        checkLength(fins.rootChord(), "Fin root chord");
        checkLength(fins.span(), "Fin span");
        checkPositive(fins.tipChord(), "Fin tip chord");
        checkPositive(fins.sweepLength(), "Fin sweep length");
        checkPositive(fins.distanceFromAftEnd(), "Fin distance from aft end");
        checkMass(fins.massInGram(), "Fins mass");
        if (fins.thickness() != null && !(fins.thickness() > 0 && fins.thickness() <= MAX_FIN_THICKNESS)) {
            throw new InvalidRocketDesignException("Fin thickness should be between 0 and " + (int) MAX_FIN_THICKNESS + " mm");
        }
        if (fins.rootChord() + fins.distanceFromAftEnd() > bodyTube.length()) {
            throw new InvalidRocketDesignException("Fins should be on the body tube (root chord + distance from aft end <= body tube length)");
        }

        checkLength(motor.length(), "Motor length");
        checkLength(motor.diameter(), "Motor diameter");
        checkMass(motor.dryMassInGram(), "Motor dry mass");
        checkMass(motor.propellantMassInGram(), "Propellant mass");
        // equal diameters: minimum diameter rocket, the motor casing is the body tube
        if (motor.diameter() > bodyTube.diameter()) {
            throw new InvalidRocketDesignException("Motor diameter should not be greater than body tube diameter");
        }
        if (motor.length() > bodyTube.length()) {
            throw new InvalidRocketDesignException("Motor length should be lower than body tube length");
        }
        checkThrustCurve(motor.thrustCurve());
        if (noseCone.massInGram() + bodyTube.massInGram() + fins.massInGram() + motor.dryMassInGram() + motor.propellantMassInGram() <= 0) {
            throw new InvalidRocketDesignException("Rocket mass should be greater than 0");
        }

        if (rocket.masses() != null) {
            for (MassComponent mass : rocket.masses()) {
                checkMass(mass.massInGram(), "Mass");
                checkPositive(mass.position(), "Mass position");
                if (mass.position() > StabilityCalculator.totalLength(rocket)) {
                    throw new InvalidRocketDesignException("Mass position should be inside the rocket");
                }
            }
        }

        checkPositive(flight.railLengthInMeter(), "Rail length");
        if (flight.launchAltitudeInMeter() < 0 || flight.launchAltitudeInMeter() > 5000) {
            throw new InvalidRocketDesignException("Launch altitude should be between 0 and 5000 m");
        }
        if (flight.dragCoefficient() <= 0 || flight.dragCoefficient() > 2) {
            throw new InvalidRocketDesignException("Drag coefficient should be between 0 and 2");
        }
        if (flight.parachuteDiameter() != null && flight.parachuteDiameter() > 0
                && (flight.parachuteDragCoefficient() <= 0 || flight.parachuteDragCoefficient() > 3)) {
            throw new InvalidRocketDesignException("Parachute drag coefficient should be between 0 and 3");
        }
        if (flight.ejectionDelayInSecond() != null && (flight.ejectionDelayInSecond() < 0 || flight.ejectionDelayInSecond() > 60)) {
            throw new InvalidRocketDesignException("Ejection delay should be between 0 and 60 s");
        }
    }

    private static void checkThrustCurve(List<ThrustPoint> thrustCurve) {
        if (thrustCurve == null || thrustCurve.size() < 2) {
            throw new InvalidRocketDesignException("Thrust curve should have at least 2 points");
        }
        if (thrustCurve.size() > MAX_THRUST_POINTS) {
            throw new InvalidRocketDesignException("Thrust curve should have at most " + MAX_THRUST_POINTS + " points");
        }
        double previousTime = -1;
        for (ThrustPoint point : thrustCurve) {
            if (point.timeInSecond() < 0 || point.thrustInNewton() < 0 || Double.isNaN(point.thrustInNewton())) {
                throw new InvalidRocketDesignException("Thrust curve should have positive times and thrusts");
            }
            if (point.timeInSecond() <= previousTime) {
                throw new InvalidRocketDesignException("Thrust curve times should be increasing");
            }
            previousTime = point.timeInSecond();
        }
    }

    private static <T> T required(T value, String name) {
        if (value == null) {
            throw new InvalidRocketDesignException(name + " is required");
        }
        return value;
    }

    private static void checkLength(double value, String name) {
        if (!(value > 0) || value > MAX_LENGTH) {
            throw new InvalidRocketDesignException(name + " should be between 0 and " + (int) MAX_LENGTH + " mm");
        }
    }

    private static void checkMass(double value, String name) {
        if (!(value >= 0) || value > MAX_MASS) {
            throw new InvalidRocketDesignException(name + " should be between 0 and " + (int) MAX_MASS + " g");
        }
    }

    private static void checkPositive(double value, String name) {
        if (!(value >= 0) || value > MAX_LENGTH) {
            throw new InvalidRocketDesignException(name + " should be positive");
        }
    }
}
