package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.NoseConeShape;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.BodyTube;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;
import com.rocketmotordesign.rocket.response.StabilityResult;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.DoubleUnaryOperator;

/**
 * Static stability of a single stage rocket.
 * <ul>
 *     <li>CP: Barrowman method (nose cone + fins, the body tube has no normal force)</li>
 *     <li>CG: masses entered by the user, located at the CG of each component (thin shell for the nose cone)</li>
 * </ul>
 * Lengths in millimeters, masses in grams, positions from the nose tip.
 */
@Component
public class StabilityCalculator {

    static final double MIN_STABILITY_MARGIN = 1;
    static final double MAX_STABILITY_MARGIN = 3;
    private static final int NOSE_INTEGRATION_STEPS = 1000;

    public StabilityResult compute(RocketComputationRequest rocket) {
        NoseCone noseCone = rocket.noseCone();
        BodyTube bodyTube = rocket.bodyTube();
        FinSet fins = rocket.fins();
        double referenceDiameter = bodyTube.diameter();

        // CP (Barrowman)
        double noseNormalForce = 2;
        double noseCp = noseCone.shape().getCpCoefficient() * noseCone.length();
        double finsNormalForce = finsNormalForceCoefficient(fins, referenceDiameter);
        double finsCp = finRootLeadingEdge(rocket) + finsCpFromRootLeadingEdge(fins);
        double cp = (noseNormalForce * noseCp + finsNormalForce * finsCp) / (noseNormalForce + finsNormalForce);

        // CG
        double motorCg = totalLength(rocket) - rocket.motor().length() / 2;
        List<double[]> structureMasses = new java.util.ArrayList<>(List.of(
                new double[]{noseCone.massInGram(), noseConeShellCg(noseCone.shape(), noseCone.length(), referenceDiameter / 2)},
                new double[]{bodyTube.massInGram(), noseCone.length() + bodyTube.length() / 2},
                new double[]{fins.massInGram(), finRootLeadingEdge(rocket) + finCgFromRootLeadingEdge(fins)},
                new double[]{rocket.motor().dryMassInGram(), motorCg}));
        if (rocket.masses() != null) {
            rocket.masses().forEach(mass -> structureMasses.add(new double[]{mass.massInGram(), mass.position()}));
        }

        double burnoutMass = structureMasses.stream().mapToDouble(m -> m[0]).sum();
        double burnoutMoment = structureMasses.stream().mapToDouble(m -> m[0] * m[1]).sum();
        double propellantMass = rocket.motor().propellantMassInGram();
        double liftoffMass = burnoutMass + propellantMass;

        double burnoutCg = burnoutMoment / burnoutMass;
        double liftoffCg = (burnoutMoment + propellantMass * motorCg) / liftoffMass;

        double stabilityMargin = (cp - liftoffCg) / referenceDiameter;
        double burnoutStabilityMargin = (cp - burnoutCg) / referenceDiameter;

        return new StabilityResult(
                totalLength(rocket),
                liftoffMass,
                burnoutMass,
                cp,
                liftoffCg,
                burnoutCg,
                stabilityMargin,
                burnoutStabilityMargin,
                noseNormalForce + finsNormalForce,
                StabilityResult.Status.of(stabilityMargin, MIN_STABILITY_MARGIN, MAX_STABILITY_MARGIN));
    }

    static double totalLength(RocketComputationRequest rocket) {
        return rocket.noseCone().length() + rocket.bodyTube().length();
    }

    static double finRootLeadingEdge(RocketComputationRequest rocket) {
        FinSet fins = rocket.fins();
        return totalLength(rocket) - fins.distanceFromAftEnd() - fins.rootChord();
    }

    /**
     * Barrowman fin normal force coefficient, with the body interference factor.
     */
    static double finsNormalForceCoefficient(FinSet fins, double referenceDiameter) {
        double radius = referenceDiameter / 2;
        double rootChord = fins.rootChord();
        double tipChord = fins.tipChord();
        double span = fins.span();
        double midChordLength = Math.sqrt(Math.pow(span, 2)
                + Math.pow(fins.sweepLength() + tipChord / 2 - rootChord / 2, 2));

        double interferenceFactor = 1 + radius / (span + radius);
        double finsCoefficient = (4 * fins.count() * Math.pow(span / referenceDiameter, 2))
                / (1 + Math.sqrt(1 + Math.pow(2 * midChordLength / (rootChord + tipChord), 2)));
        return interferenceFactor * finsCoefficient;
    }

    /**
     * Barrowman fin CP position from the leading edge of the fin root.
     */
    static double finsCpFromRootLeadingEdge(FinSet fins) {
        double rootChord = fins.rootChord();
        double tipChord = fins.tipChord();
        double chordSum = rootChord + tipChord;
        return fins.sweepLength() * (rootChord + 2 * tipChord) / (3 * chordSum)
                + (chordSum - rootChord * tipChord / chordSum) / 6;
    }

    /**
     * Centroid of the trapezoidal fin, along the rocket axis, from the leading edge of the fin root.
     */
    static double finCgFromRootLeadingEdge(FinSet fins) {
        double rootChord = fins.rootChord();
        double tipChord = fins.tipChord();
        return (fins.sweepLength() * (rootChord + 2 * tipChord) + rootChord * rootChord + rootChord * tipChord + tipChord * tipChord)
                / (3 * (rootChord + tipChord));
    }

    /**
     * CG of a thin shell nose cone (surface of revolution), from the nose tip.
     */
    static double noseConeShellCg(NoseConeShape shape, double length, double radius) {
        DoubleUnaryOperator profile = noseConeProfile(shape, length, radius);
        double step = length / NOSE_INTEGRATION_STEPS;
        double surface = 0;
        double moment = 0;
        for (int i = 0; i < NOSE_INTEGRATION_STEPS; i++) {
            double x1 = i * step;
            double x2 = x1 + step;
            double r1 = profile.applyAsDouble(x1);
            double r2 = profile.applyAsDouble(x2);
            // lateral surface of the frustum between x1 and x2
            double elementSurface = Math.PI * (r1 + r2) * Math.hypot(step, r2 - r1);
            surface += elementSurface;
            moment += elementSurface * (x1 + x2) / 2;
        }
        return moment / surface;
    }

    /**
     * @return the radius of the nose cone at the distance x from the tip
     */
    static DoubleUnaryOperator noseConeProfile(NoseConeShape shape, double length, double radius) {
        return switch (shape) {
            case CONICAL -> x -> radius * x / length;
            case OGIVE -> {
                // tangent ogive
                double rho = (radius * radius + length * length) / (2 * radius);
                yield x -> Math.sqrt(Math.max(rho * rho - Math.pow(length - x, 2), 0)) + radius - rho;
            }
            case PARABOLIC -> x -> radius * (2 * x / length - Math.pow(x / length, 2));
        };
    }
}
