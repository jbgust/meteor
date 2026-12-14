// Génère jsrm-reference.json avec la vraie lib Java JSRM, pour vérifier que le portage JavaScript
// (src/modules/jsrm) donne les mêmes résultats. Voir generate.sh.

import com.github.jbgust.jsrm.application.JSRMConfig;
import com.github.jbgust.jsrm.application.JSRMConfigBuilder;
import com.github.jbgust.jsrm.application.JSRMSimulation;
import com.github.jbgust.jsrm.application.motor.CombustionChamber;
import com.github.jbgust.jsrm.application.motor.PropellantGrain;
import com.github.jbgust.jsrm.application.motor.SolidRocketMotor;
import com.github.jbgust.jsrm.application.motor.grain.GrainSurface;
import com.github.jbgust.jsrm.application.motor.grain.HollowCylinderGrain;
import com.github.jbgust.jsrm.application.motor.propellant.PropellantType;
import com.github.jbgust.jsrm.application.motor.propellant.SolidPropellant;
import com.github.jbgust.jsrm.application.exception.ChamberPressureOutOfBoundException;
import com.github.jbgust.jsrm.application.result.JSRMResult;
import com.github.jbgust.jsrm.application.result.MotorParameters;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.StringJoiner;

public class GenerateJsrmReference {

    /** Plage de vitesse de combustion : from inclus, to exclu, null = pas de borne. */
    record BurnRate(Double from, Double to, double burnRateCoefficient, double pressureExponent) {}

    record Propellant(String name, double idealMassDensity, double k2Ph, double k, double effectiveMolecularWeight,
                      double chamberTemperature, List<BurnRate> burnRate) implements SolidPropellant {
        public String getDescription() { return name; }
        public double getIdealMassDensity() { return idealMassDensity; }
        public double getK2Ph() { return k2Ph; }
        public double getK() { return k; }
        public double getEffectiveMolecularWeight() { return effectiveMolecularWeight; }
        public double getChamberTemperature() { return chamberTemperature; }
        public double getBurnRateCoefficient(double p) { return find(p).burnRateCoefficient(); }
        public double getPressureExponent(double p) { return find(p).pressureExponent(); }
        private BurnRate find(double p) {
            return burnRate.stream()
                    .filter(r -> (r.from() == null || p >= r.from()) && (r.to() == null || p < r.to()))
                    .findFirst()
                    .orElseThrow(() -> new ChamberPressureOutOfBoundException(name + " out of range (" + p + ")"));
        }
    }

    record Grain(double outerDiameter, double coreDiameter, double segmentLength, int numberOfSegment,
                 GrainSurface outerSurface, GrainSurface endsSurface, GrainSurface coreSurface) {}

    record Case(String name, String propellantType, Propellant customPropellant, Grain grain,
                double chamberDiameter, double chamberLength, double throatDiameter,
                Map<String, Object> config, int sampleStep) {}

    public static void main(String[] args) throws Exception {
        Path output = Path.of(args.length > 0 ? args[0] : "jsrm-reference.json");
        Propellant custom = new Propellant("CUSTOM", 1.8, 1.15, 1.2, 40.0, 1650.0, List.of(
                new BurnRate(null, 1.0, 9.5, 0.55),
                new BurnRate(1.0, 4.0, 8.2, 0.1),
                new BurnRate(4.0, null, 4.1, 0.6)));
        Propellant narrowRange = new Propellant("NARROW", 1.8, 1.15, 1.2, 40.0, 1650.0, List.of(
                new BurnRate(0.0, 0.5, 9.5, 0.55)));

        List<Case> cases = List.of(
                new Case("KNSB fine, BATES 4 segments, tuyère optimale, config par défaut", "KNSB_FINE", null,
                        new Grain(69, 20, 115, 4, GrainSurface.INHIBITED, GrainSurface.EXPOSED, GrainSurface.EXPOSED),
                        75, 470, 17.39, Map.of(), 10),
                new Case("KNDX, toutes faces exposées, tuyère fixe, érosion et combustion érosive", "KNDX", null,
                        new Grain(30, 10, 50, 2, GrainSurface.EXPOSED, GrainSurface.EXPOSED, GrainSurface.EXPOSED),
                        35, 110, 7, config(
                                "nozzleExpansionRatio", 6.0, "nozzleErosionInMillimeter", 0.2,
                                "erosiveBurningVelocityCoefficient", 0.5, "ambiantPressureInMPa", 0.09,
                                "densityRatio", 0.92, "combustionEfficiencyRatio", 0.9, "nozzleEfficiency", 0.8,
                                "numberOfCalculationLine", 300), 1),
                new Case("Propergol personnalisé à 3 plages, cœur inhibé, safe KN", null, custom,
                        new Grain(40, 12, 60, 3, GrainSurface.EXPOSED, GrainSurface.EXPOSED, GrainSurface.INHIBITED),
                        42, 200, 9, config("safeKNFailure", true), 10),
                new Case("KNSU, Kn faible avec correction safe KN", "KNSU", null,
                        new Grain(50, 30, 40, 1, GrainSurface.INHIBITED, GrainSurface.INHIBITED, GrainSurface.EXPOSED),
                        50, 45, 29, config("safeKNFailure", true, "numberOfCalculationLine", 500), 5),
                new Case("Tuyère fixe à faible rapport de détente (solveur lent)", "KNSB_FINE", null,
                        new Grain(69, 20, 115, 4, GrainSurface.INHIBITED, GrainSurface.EXPOSED, GrainSurface.EXPOSED),
                        75, 470, 17.39, config("nozzleExpansionRatio", 1.8, "numberOfCalculationLine", 400), 5),
                new Case("Erreur : résultat NaN pendant le calcul", "KNSB_COARSE", null,
                        new Grain(40, 15, 70, 2, GrainSurface.INHIBITED, GrainSurface.EXPOSED, GrainSurface.EXPOSED),
                        40, 150, 10, config("nozzleExpansionRatio", 1.6, "numberOfCalculationLine", 400), 5),
                new Case("Erreur : cœur plus petit que le col", "KNSB_FINE", null,
                        new Grain(69, 15, 115, 4, GrainSurface.INHIBITED, GrainSurface.EXPOSED, GrainSurface.EXPOSED),
                        75, 470, 17.39, Map.of(), 10),
                new Case("Erreur : pression hors des plages du propergol", null, narrowRange,
                        new Grain(69, 20, 115, 4, GrainSurface.INHIBITED, GrainSurface.EXPOSED, GrainSurface.EXPOSED),
                        75, 470, 17.39, Map.of(), 10)
        );

        StringJoiner json = new StringJoiner(",\n", "[\n", "\n]\n");
        for (Case c : cases) {
            json.add(run(c));
        }
        Files.writeString(output, json.toString());
        System.out.println("Écrit : " + output.toAbsolutePath());
    }

    private static Map<String, Object> config(Object... keyValues) {
        Map<String, Object> config = new LinkedHashMap<>();
        for (int i = 0; i < keyValues.length; i += 2) {
            config.put((String) keyValues[i], keyValues[i + 1]);
        }
        return config;
    }

    private static JSRMConfig toJsrmConfig(Map<String, Object> config) {
        JSRMConfigBuilder builder = new JSRMConfigBuilder();
        config.forEach((key, value) -> {
            switch (key) {
                case "nozzleExpansionRatio" -> builder.withNozzleExpansionRatio((Double) value);
                case "nozzleErosionInMillimeter" -> builder.withNozzleErosionInMillimeter((Double) value);
                case "erosiveBurningVelocityCoefficient" -> builder.withErosiveBurningVelocityCoefficient((Double) value);
                case "erosiveBurningAreaRatioThreshold" -> builder.withErosiveBurningAreaRatioThreshold((Double) value);
                case "ambiantPressureInMPa" -> builder.withAmbiantPressureInMPa((Double) value);
                case "densityRatio" -> builder.withDensityRatio((Double) value);
                case "combustionEfficiencyRatio" -> builder.withCombustionEfficiencyRatio((Double) value);
                case "nozzleEfficiency" -> builder.withNozzleEfficiency((Double) value);
                case "numberOfCalculationLine" -> builder.withNumberOfCalculationLine((Integer) value);
                case "safeKNFailure" -> builder.withSafeKNFailure((Boolean) value);
                default -> throw new IllegalArgumentException(key);
            }
        });
        return builder.createJSRMConfig();
    }

    private static String run(Case c) {
        SolidPropellant propellant = c.propellantType() != null ? PropellantType.valueOf(c.propellantType()) : c.customPropellant();
        Grain g = c.grain();
        SolidRocketMotor motor = new SolidRocketMotor(
                new PropellantGrain(propellant, new HollowCylinderGrain(g.outerDiameter(), g.coreDiameter(),
                        g.segmentLength(), g.numberOfSegment(), g.outerSurface(), g.endsSurface(), g.coreSurface())),
                new CombustionChamber(c.chamberDiameter(), c.chamberLength()),
                c.throatDiameter());

        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("name", str(c.name()));
        fields.put("propellantType", c.propellantType() == null ? "null" : str(c.propellantType()));
        fields.put("customPropellant", c.customPropellant() == null ? "null" : propellantJson(c.customPropellant()));
        fields.put("grain", "{\"outerDiameter\": " + g.outerDiameter() + ", \"coreDiameter\": " + g.coreDiameter()
                + ", \"segmentLength\": " + g.segmentLength() + ", \"numberOfSegment\": " + g.numberOfSegment()
                + ", \"outerSurface\": " + str(g.outerSurface().name()) + ", \"endsSurface\": " + str(g.endsSurface().name())
                + ", \"coreSurface\": " + str(g.coreSurface().name()) + "}");
        fields.put("chamberDiameter", Double.toString(c.chamberDiameter()));
        fields.put("chamberLength", Double.toString(c.chamberLength()));
        fields.put("throatDiameter", Double.toString(c.throatDiameter()));
        StringJoiner config = new StringJoiner(", ", "{", "}");
        c.config().forEach((key, value) -> config.add(str(key) + ": " + value));
        fields.put("config", config.toString());

        try {
            JSRMResult result = new JSRMSimulation(motor).run(toJsrmConfig(c.config()));
            fields.put("result", resultJson(result, c.sampleStep()));
        } catch (Exception e) {
            List<String> causes = new ArrayList<>();
            String formula = null;
            for (Throwable t = e; t != null; t = t.getCause()) {
                causes.add(str(t.getClass().getSimpleName()));
                if (formula == null && t.getMessage() != null && t.getMessage().startsWith("Failed to compute ")) {
                    formula = t.getMessage().substring("Failed to compute ".length()).split(" ")[0];
                }
            }
            fields.put("error", "{\"type\": " + str(e.getClass().getSimpleName()) + ", \"message\": " + str(e.getMessage())
                    + ", \"causes\": " + causes + ", \"formula\": " + (formula == null ? "null" : str(formula)) + "}");
        }
        StringJoiner caseJson = new StringJoiner(",\n    ", "  {\n    ", "\n  }");
        fields.forEach((key, value) -> caseJson.add(str(key) + ": " + value));
        return caseJson.toString();
    }

    private static String propellantJson(Propellant p) {
        StringJoiner ranges = new StringJoiner(", ", "[", "]");
        p.burnRate().forEach(r -> ranges.add("{" + (r.from() == null ? "" : "\"from\": " + r.from() + ", ")
                + (r.to() == null ? "" : "\"to\": " + r.to() + ", ")
                + "\"burnRateCoefficient\": " + r.burnRateCoefficient() + ", \"pressureExponent\": " + r.pressureExponent() + "}"));
        return "{\"name\": " + str(p.name()) + ", \"idealMassDensity\": " + p.idealMassDensity() + ", \"k2Ph\": " + p.k2Ph()
                + ", \"k\": " + p.k() + ", \"effectiveMolecularWeight\": " + p.effectiveMolecularWeight()
                + ", \"chamberTemperature\": " + p.chamberTemperature() + ", \"burnRate\": " + ranges + "}";
    }

    private static String resultJson(JSRMResult r, int sampleStep) {
        List<MotorParameters> parameters = r.getMotorParameters();
        StringJoiner sampled = new StringJoiner(",\n      ", "[\n      ", "\n    ]");
        for (int i = 0; i < parameters.size(); i++) {
            if (i % sampleStep == 0 || i >= parameters.size() - 3) {
                MotorParameters p = parameters.get(i);
                sampled.add("[" + i + ", " + p.getTimeSinceBurnStartInSecond() + ", " + p.getThrustInNewton() + ", " + p.getKn()
                        + ", " + p.getChamberPressureInMPa() + ", " + p.getMassFlowRateInKgPerSec() + ", " + p.getGrainMassInKg() + "]");
            }
        }
        var n = r.getNozzle();
        return "{\n    \"maxThrustInNewton\": " + r.getMaxThrustInNewton()
                + ",\n    \"totalImpulseInNewtonSecond\": " + r.getTotalImpulseInNewtonSecond()
                + ",\n    \"specificImpulseInSecond\": " + r.getSpecificImpulseInSecond()
                + ",\n    \"maxChamberPressureInMPa\": " + r.getMaxChamberPressureInMPa()
                + ",\n    \"averageChamberPressureInMPa\": " + r.getAverageChamberPressureInMPa()
                + ",\n    \"thrustTimeInSecond\": " + r.getThrustTimeInSecond()
                + ",\n    \"motorClassification\": " + str(r.getMotorClassification().name())
                + ",\n    \"averageThrustInNewton\": " + r.getAverageThrustInNewton()
                + ",\n    \"grainMassInKg\": " + r.getGrainMassInKg()
                + ",\n    \"numberOfKNCorrection\": " + r.getNumberOfKNCorrection()
                + ",\n    \"portToThroatAreaWarning\": " + str(r.getPortToThroatAreaWarning().name())
                + ",\n    \"portToThroatArea\": " + r.getPortToThroatArea()
                + ",\n    \"nozzle\": {\"nozzleThroatDiameterInMillimeter\": " + n.getNozzleThroatDiameterInMillimeter()
                + ", \"chamberInsideDiameterInMillimeter\": " + n.getChamberInsideDiameterInMillimeter()
                + ", \"optimalNozzleExpansionRatio\": " + n.getOptimalNozzleExpansionRatio()
                + ", \"optimalNozzleExitDiameterInMillimeter\": " + n.getOptimalNozzleExitDiameterInMillimeter()
                + ", \"nozzleExpansionRatio\": " + n.getNozzleExpansionRatio()
                + ", \"nozzleExitDiameterInMillimeter\": " + n.getNozzleExitDiameterInMillimeter()
                + ", \"initialNozzleExitSpeedInMach\": " + n.getInitialNozzleExitSpeedInMach()
                + ", \"finalNozzleExitSpeedInMach\": " + n.getFinalNozzleExitSpeedInMach()
                + ", \"convergenceLengthAt30\": " + n.getConvergenceLenghtInMillimeter(30)
                + ", \"divergenceLengthAt12\": " + n.getDivergenceLenghtInMillimeter(12) + "}"
                + ",\n    \"motorParametersCount\": " + parameters.size()
                + ",\n    \"motorParameters\": " + sampled + "\n  }";
    }

    private static String str(String value) {
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\t", "\\t") + "\"";
    }
}
