package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.DeploymentEvent;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;
import com.rocketmotordesign.rocket.response.FlightPoint;
import com.rocketmotordesign.rocket.response.FlightResult;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

import static com.rocketmotordesign.rocket.service.Atmosphere.GRAVITY;

/**
 * Vertical flight simulation (1 degree of freedom, no wind), integrated with Runge-Kutta 4:
 * thrust from the motor thrust curve, propellant mass consumed proportionally to the delivered impulse,
 * drag with the ISA air density and a drag coefficient depending on the Mach number, parachute deployed at burnout or apogee + ejection delay (or at apogee).
 * SI units: seconds, meters, kilograms, newtons.
 */
@Component
public class FlightSimulator {

    private static final double POWERED_TIME_STEP = 0.001;
    private static final double COASTING_TIME_STEP = 0.01;
    private static final double MAX_FLIGHT_TIME = 3600;
    private static final int MAX_TRAJECTORY_POINTS = 500;

    /**
     * Simulation with a constant drag coefficient and the ejection delay counted from burnout (motor delay).
     */
    public FlightResult simulate(Motor motor, double liftoffMass, double referenceArea, double dragCoefficient,
                                 double railLength, double launchAltitude,
                                 double parachuteDragArea, Double ejectionDelay) {
        return simulate(motor, liftoffMass, referenceArea, dragCoefficient, railLength, launchAltitude,
                parachuteDragArea, ejectionDelay, DeploymentEvent.BURNOUT);
    }

    /**
     * Simulation with a constant drag coefficient.
     */
    public FlightResult simulate(Motor motor, double liftoffMass, double referenceArea, double dragCoefficient,
                                 double railLength, double launchAltitude,
                                 double parachuteDragArea, Double ejectionDelay, DeploymentEvent deploymentEvent) {
        return simulate(motor, liftoffMass, referenceArea, DragModel.constant(dragCoefficient), railLength, launchAltitude,
                parachuteDragArea, ejectionDelay, deploymentEvent);
    }

    /**
     * @param dragModel drag coefficient of the rocket as a function of the Mach number
     * @param parachuteDragArea parachute drag coefficient x area (m2), 0 when there is no parachute
     * @param ejectionDelay delay between the deployment event and deployment, null to deploy at apogee
     * @param deploymentEvent event from which the ejection delay is counted
     * @return the flight result, null if the rocket can't lift off
     */
    public FlightResult simulate(Motor motor, double liftoffMass, double referenceArea, DragModel dragModel,
                                 double railLength, double launchAltitude,
                                 double parachuteDragArea, Double ejectionDelay, DeploymentEvent deploymentEvent) {
        Flight flight = new Flight(motor, liftoffMass, referenceArea, dragModel, launchAltitude, parachuteDragArea);
        return flight.run(railLength, ejectionDelay, deploymentEvent);
    }

    /**
     * Motor thrust curve and propellant mass.
     */
    public static class Motor {
        private final double[] times;
        private final double[] thrusts;
        private final double[] cumulatedImpulses;
        private final double propellantMass;

        public Motor(List<ThrustPoint> thrustCurve, double propellantMass) {
            this.propellantMass = propellantMass;
            times = thrustCurve.stream().mapToDouble(ThrustPoint::timeInSecond).toArray();
            thrusts = thrustCurve.stream().mapToDouble(ThrustPoint::thrustInNewton).toArray();
            cumulatedImpulses = new double[times.length];
            for (int i = 1; i < times.length; i++) {
                cumulatedImpulses[i] = cumulatedImpulses[i - 1] + (times[i] - times[i - 1]) * (thrusts[i] + thrusts[i - 1]) / 2;
            }
        }

        public double burnTime() {
            return times[times.length - 1];
        }

        public double totalImpulse() {
            return cumulatedImpulses[cumulatedImpulses.length - 1];
        }

        public double thrust(double time) {
            if (time < times[0] || time > burnTime()) {
                return 0;
            }
            int i = segment(time);
            return thrusts[i] + (thrusts[i + 1] - thrusts[i]) * (time - times[i]) / (times[i + 1] - times[i]);
        }

        /**
         * @return the propellant mass consumed at this time (proportional to the delivered impulse)
         */
        public double consumedPropellant(double time) {
            if (time <= times[0] || totalImpulse() <= 0) {
                return 0;
            }
            if (time >= burnTime()) {
                return propellantMass;
            }
            int i = segment(time);
            double impulse = cumulatedImpulses[i] + (time - times[i]) * (thrusts[i] + thrust(time)) / 2;
            return propellantMass * impulse / totalImpulse();
        }

        private int segment(double time) {
            int i = 0;
            while (i < times.length - 2 && time > times[i + 1]) {
                i++;
            }
            return i;
        }
    }

    private static class Flight {
        private final Motor motor;
        private final double liftoffMass;
        private final double referenceArea;
        private final DragModel dragModel;
        private final double launchAltitude;
        private final double parachuteDragArea;

        private boolean liftoff;
        private boolean deployed;

        Flight(Motor motor, double liftoffMass, double referenceArea, DragModel dragModel, double launchAltitude,
               double parachuteDragArea) {
            this.motor = motor;
            this.liftoffMass = liftoffMass;
            this.referenceArea = referenceArea;
            this.dragModel = dragModel;
            this.launchAltitude = launchAltitude;
            this.parachuteDragArea = parachuteDragArea;
        }

        double mass(double time) {
            return liftoffMass - motor.consumedPropellant(time);
        }

        double acceleration(double time, double altitude, double velocity) {
            double mass = mass(time);
            double thrust = motor.thrust(time);
            if (!liftoff) {
                // on the launch pad until the thrust exceeds the weight
                return 0;
            }
            double mach = Math.abs(velocity) / Atmosphere.speedOfSound(launchAltitude + altitude);
            double dragArea = referenceArea * dragModel.dragCoefficient(mach) + (deployed ? parachuteDragArea : 0);
            double drag = 0.5 * Atmosphere.density(launchAltitude + altitude) * velocity * Math.abs(velocity) * dragArea;
            return (thrust - drag) / mass - GRAVITY;
        }

        FlightResult run(double railLength, Double ejectionDelay, DeploymentEvent deploymentEvent) {
            boolean afterApogee = deploymentEvent == DeploymentEvent.APOGEE;
            double burnTime = motor.burnTime();
            List<FlightPoint> trajectory = new ArrayList<>();

            double time = 0;
            double altitude = 0;
            double velocity = 0;

            Double railExitVelocity = null;
            Double apogeeTime = null;
            double apogee = 0;
            Double burnoutAltitude = null;
            double maxVelocity = 0;
            double maxMach = 0;
            double maxAcceleration = 0;
            Double deploymentAltitude = null;
            Double deploymentVelocity = null;
            Double deploymentTime = ejectionDelay != null && !afterApogee ? burnTime + ejectionDelay : null;

            trajectory.add(new FlightPoint(0, 0, 0, 0));

            while (time < MAX_FLIGHT_TIME) {
                if (!liftoff && motor.thrust(time) > mass(time) * GRAVITY) {
                    liftoff = true;
                }
                if (!liftoff && time > burnTime) {
                    return null;
                }

                double step = time < burnTime ? POWERED_TIME_STEP : COASTING_TIME_STEP;
                double[] next = rungeKutta4(time, altitude, velocity, step);
                double nextTime = time + step;
                double nextAltitude = next[0];
                double nextVelocity = next[1];
                if (nextAltitude < 0 && apogeeTime == null) {
                    // thrust lower than the weight just after liftoff: the rocket stays on the pad
                    nextAltitude = 0;
                    nextVelocity = 0;
                }
                double acceleration = acceleration(nextTime, nextAltitude, nextVelocity);

                if (liftoff && nextAltitude <= 0 && apogeeTime != null) {
                    // landing: interpolate the time when the altitude is 0
                    double ratio = altitude / (altitude - nextAltitude);
                    double landingTime = time + ratio * step;
                    double landingVelocity = velocity + ratio * (nextVelocity - velocity);
                    trajectory.add(new FlightPoint(landingTime, 0, landingVelocity, acceleration));
                    return new FlightResult(
                            apogee,
                            apogeeTime,
                            maxVelocity,
                            maxMach,
                            maxAcceleration,
                            railExitVelocity != null ? railExitVelocity : 0,
                            burnTime,
                            burnoutAltitude != null ? burnoutAltitude : apogee,
                            Math.max(apogeeTime - burnTime, 0),
                            deploymentTime != null ? deploymentTime - burnTime : Math.max(apogeeTime - burnTime, 0),
                            deploymentAltitude,
                            deploymentVelocity,
                            Math.abs(landingVelocity),
                            landingTime,
                            reduce(trajectory));
                }

                if (railExitVelocity == null && nextAltitude >= railLength) {
                    double ratio = (railLength - altitude) / (nextAltitude - altitude);
                    railExitVelocity = velocity + ratio * (nextVelocity - velocity);
                }
                if (burnoutAltitude == null && nextTime >= burnTime) {
                    burnoutAltitude = nextAltitude;
                }
                if (apogeeTime == null && liftoff && velocity > 0 && nextVelocity <= 0) {
                    double ratio = velocity / (velocity - nextVelocity);
                    apogeeTime = time + ratio * step;
                    apogee = Math.max(altitude, nextAltitude);
                    if (deploymentTime == null) {
                        deploymentTime = apogeeTime + (afterApogee && ejectionDelay != null ? ejectionDelay : 0);
                    }
                }
                if (!deployed) {
                    maxAcceleration = Math.max(maxAcceleration, acceleration);
                }
                if (!deployed && deploymentTime != null && nextTime >= deploymentTime && parachuteDragArea > 0) {
                    deployed = true;
                    deploymentAltitude = nextAltitude;
                    deploymentVelocity = Math.abs(nextVelocity);
                }
                maxVelocity = Math.max(maxVelocity, nextVelocity);
                maxMach = Math.max(maxMach, nextVelocity / Atmosphere.speedOfSound(launchAltitude + nextAltitude));

                time = nextTime;
                altitude = liftoff ? nextAltitude : 0;
                velocity = liftoff ? nextVelocity : 0;
                trajectory.add(new FlightPoint(time, altitude, velocity, liftoff ? acceleration : 0));
            }

            throw new InvalidRocketDesignException("The flight lasts more than " + (int) MAX_FLIGHT_TIME + " seconds");
        }

        private double[] rungeKutta4(double time, double altitude, double velocity, double step) {
            double k1h = velocity;
            double k1v = acceleration(time, altitude, velocity);
            double k2h = velocity + step / 2 * k1v;
            double k2v = acceleration(time + step / 2, altitude + step / 2 * k1h, k2h);
            double k3h = velocity + step / 2 * k2v;
            double k3v = acceleration(time + step / 2, altitude + step / 2 * k2h, k3h);
            double k4h = velocity + step * k3v;
            double k4v = acceleration(time + step, altitude + step * k3h, k4h);
            return new double[]{
                    altitude + step / 6 * (k1h + 2 * k2h + 2 * k3h + k4h),
                    velocity + step / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)};
        }

        private static List<FlightPoint> reduce(List<FlightPoint> trajectory) {
            if (trajectory.size() <= MAX_TRAJECTORY_POINTS) {
                return trajectory;
            }
            List<FlightPoint> reduced = new ArrayList<>();
            double stride = (trajectory.size() - 1) / (double) (MAX_TRAJECTORY_POINTS - 1);
            for (int i = 0; i < MAX_TRAJECTORY_POINTS - 1; i++) {
                reduced.add(trajectory.get((int) Math.round(i * stride)));
            }
            reduced.add(trajectory.getLast());
            return reduced;
        }
    }
}
