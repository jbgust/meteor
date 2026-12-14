// Génère les résultats de référence de la vraie lib Java JSRM, pour vérifier que le portage JavaScript
// (src/modules/jsrm) donne les mêmes résultats. Voir generate.sh.
//  - jsrm-reference.json : simulations complètes et cas d'erreur
//  - jsrm-grain-reference.json : géométrie des grains (surfaces, volume) à différents avancements

import com.github.jbgust.jsrm.application.JSRMConfig;
import com.github.jbgust.jsrm.application.JSRMConfigBuilder;
import com.github.jbgust.jsrm.application.JSRMSimulation;
import com.github.jbgust.jsrm.application.exception.ChamberPressureOutOfBoundException;
import com.github.jbgust.jsrm.application.motor.CombustionChamber;
import com.github.jbgust.jsrm.application.motor.PropellantGrain;
import com.github.jbgust.jsrm.application.motor.SolidRocketMotor;
import com.github.jbgust.jsrm.application.motor.grain.*;
import com.github.jbgust.jsrm.application.motor.propellant.PropellantType;
import com.github.jbgust.jsrm.application.motor.propellant.SolidPropellant;
import com.github.jbgust.jsrm.application.result.JSRMResult;
import com.github.jbgust.jsrm.application.result.MotorParameters;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.StringJoiner;

import static com.github.jbgust.jsrm.application.motor.grain.GrainSurface.EXPOSED;
import static com.github.jbgust.jsrm.application.motor.grain.GrainSurface.INHIBITED;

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

    /** Grain décrit par son type et ses paramètres, dans l'ordre du constructeur Java. */
    record Grain(String type, Map<String, Object> params) {
        GrainConfigutation create() {
            List<Object> v = new ArrayList<>(params.values());
            return switch (type) {
                case "HollowCylinderGrain" -> new HollowCylinderGrain(d(v, 0), d(v, 1), d(v, 2), i(v, 3), s(v, 4), s(v, 5), s(v, 6));
                case "StarGrain" -> new StarGrain(d(v, 0), d(v, 1), d(v, 2), i(v, 3), i(v, 4), d(v, 5), s(v, 6));
                case "FinocylGrain" -> new FinocylGrain(d(v, 0), d(v, 1), d(v, 2), d(v, 3), i(v, 4), d(v, 5), i(v, 6), s(v, 7));
                case "CSlotGrain" -> new CSlotGrain(d(v, 0), d(v, 1), d(v, 2), d(v, 3), d(v, 4), i(v, 5), d(v, 6), s(v, 7));
                case "MoonBurnerGrain" -> new MoonBurnerGrain(d(v, 0), d(v, 1), d(v, 2), i(v, 3), d(v, 4), s(v, 5));
                case "RodAndTubeGrain" -> new RodAndTubeGrain(d(v, 0), d(v, 1), d(v, 2), i(v, 3), d(v, 4), s(v, 5));
                case "EndBurnerGrain" -> new EndBurnerGrain(d(v, 0), d(v, 1), d(v, 2), d(v, 3));
                default -> throw new IllegalArgumentException(type);
            };
        }
        private static double d(List<Object> v, int i) { return ((Number) v.get(i)).doubleValue(); }
        private static int i(List<Object> v, int i) { return (Integer) v.get(i); }
        private static GrainSurface s(List<Object> v, int i) { return (GrainSurface) v.get(i); }

        String toJson() {
            StringJoiner json = new StringJoiner(", ", "{", "}");
            json.add("\"type\": " + str(type));
            params.forEach((key, value) -> json.add(str(key) + ": " + (value instanceof GrainSurface g ? str(g.name()) : value)));
            return json.toString();
        }
    }

    record Case(String name, String propellantType, Propellant customPropellant, Grain grain,
                double chamberDiameter, double chamberLength, double throatDiameter,
                Map<String, Object> config, int sampleStep) {}

    private static final Propellant CUSTOM = new Propellant("CUSTOM", 1.8, 1.15, 1.2, 40.0, 1650.0, List.of(
            new BurnRate(null, 1.0, 9.5, 0.55),
            new BurnRate(1.0, 4.0, 8.2, 0.1),
            new BurnRate(4.0, null, 4.1, 0.6)));
    private static final Propellant NARROW = new Propellant("NARROW", 1.8, 1.15, 1.2, 40.0, 1650.0, List.of(
            new BurnRate(0.0, 0.5, 9.5, 0.55)));

    static Grain hollow(double outer, double core, double length, int segments, GrainSurface outerSurface,
                        GrainSurface endsSurface, GrainSurface coreSurface) {
        return new Grain("HollowCylinderGrain", map("outerDiameter", outer, "coreDiameter", core, "segmentLength", length,
                "numberOfSegment", segments, "outerSurface", outerSurface, "endsSurface", endsSurface, "coreSurface", coreSurface));
    }

    static Grain star(double outer, double inner, double point, int pointCount, int segments, double length, GrainSurface ends) {
        return new Grain("StarGrain", map("outerDiameter", outer, "innerDiameter", inner, "pointDiameter", point,
                "pointCount", pointCount, "numberOfSegment", segments, "segmentLength", length, "endSurface", ends));
    }

    static Grain finocyl(double outer, double inner, double finWidth, double finDiameter, int finCount, double length,
                         int segments, GrainSurface ends) {
        return new Grain("FinocylGrain", map("outerDiameter", outer, "innerDiameter", inner, "finWidth", finWidth,
                "finDiameter", finDiameter, "finCount", finCount, "length", length, "numberOfSegment", segments, "endSurface", ends));
    }

    static Grain cslot(double outer, double core, double slotWidth, double slotDepth, double slotOffset, int segments,
                       double length, GrainSurface ends) {
        return new Grain("CSlotGrain", map("outerDiameter", outer, "coreDiameter", core, "slotWidth", slotWidth,
                "slotDepth", slotDepth, "slotOffset", slotOffset, "numberOfSegment", segments, "length", length, "endSurface", ends));
    }

    static Grain moon(double outer, double core, double offset, int segments, double length, GrainSurface ends) {
        return new Grain("MoonBurnerGrain", map("outerDiameter", outer, "coreDiameter", core, "coreOffset", offset,
                "numberOfSegment", segments, "length", length, "endSurface", ends));
    }

    static Grain rodAndTube(double rod, double tubeOuter, double tubeInner, int segments, double length, GrainSurface ends) {
        return new Grain("RodAndTubeGrain", map("rodDiameter", rod, "tubeOuterDiameter", tubeOuter, "tubeInnerDiameter", tubeInner,
                "numberOfSegment", segments, "length", length, "endSurface", ends));
    }

    static Grain endBurner(double length, double outer, double holeDiameter, double holeDepth) {
        return new Grain("EndBurnerGrain", map("length", length, "outerDiameter", outer, "holeDiameter", holeDiameter,
                "holeDepth", holeDepth));
    }

    public static void main(String[] args) throws Exception {
        Path directory = Path.of(args.length > 0 ? args[0] : ".");
        Grain bates = hollow(69, 20, 115, 4, INHIBITED, EXPOSED, EXPOSED);

        List<Case> cases = List.of(
                new Case("KNSB fine, BATES 4 segments, tuyère optimale, config par défaut", "KNSB_FINE", null,
                        bates, 75, 470, 17.39, Map.of(), 10),
                new Case("KNDX, toutes faces exposées, tuyère fixe, érosion et combustion érosive", "KNDX", null,
                        hollow(30, 10, 50, 2, EXPOSED, EXPOSED, EXPOSED), 35, 110, 7, map(
                        "nozzleExpansionRatio", 6.0, "nozzleErosionInMillimeter", 0.2,
                        "erosiveBurningVelocityCoefficient", 0.5, "ambiantPressureInMPa", 0.09,
                        "densityRatio", 0.92, "combustionEfficiencyRatio", 0.9, "nozzleEfficiency", 0.8,
                        "numberOfCalculationLine", 300), 1),
                new Case("Propergol personnalisé à 3 plages, cœur inhibé, safe KN", null, CUSTOM,
                        hollow(40, 12, 60, 3, EXPOSED, EXPOSED, INHIBITED), 42, 200, 9, map("safeKNFailure", true), 10),
                new Case("KNSU, Kn faible avec correction safe KN", "KNSU", null,
                        hollow(50, 30, 40, 1, INHIBITED, INHIBITED, EXPOSED), 50, 45, 29,
                        map("safeKNFailure", true, "numberOfCalculationLine", 500), 5),
                new Case("Tuyère fixe à faible rapport de détente (solveur lent)", "KNSB_FINE", null,
                        bates, 75, 470, 17.39, map("nozzleExpansionRatio", 1.8, "numberOfCalculationLine", 400), 5),
                new Case("Grain étoile 6 branches, extrémités exposées", "KNSB_FINE", null,
                        star(69, 20, 40, 6, 3, 115, EXPOSED), 75, 400, 22, Map.of(), 10),
                new Case("Grain finocyl 5 ailettes, extrémités inhibées", "KNDX", null,
                        finocyl(69, 20, 3, 50, 5, 115, 3, INHIBITED), 75, 400, 20, Map.of(), 10),
                new Case("Grain C-slot", "KNSB_FINE", null,
                        cslot(69, 20, 4, 30, 5, 3, 115, EXPOSED), 75, 400, 17, Map.of(), 10),
                new Case("Grain moon burner", "KNSU", null,
                        moon(69, 20, 8, 3, 115, EXPOSED), 75, 400, 17, Map.of(), 10),
                new Case("Grain rod and tube", "KNSB_FINE", null,
                        rodAndTube(20, 69, 40, 3, 115, EXPOSED), 75, 400, 19, Map.of(), 10),
                new Case("Grain end burner avec trou", "KNDX", null,
                        endBurner(100, 69, 20, 30), 75, 110, 8, map("safeKNFailure", true), 10),
                new Case("Erreur : cœur plus petit que le col", "KNSB_FINE", null,
                        hollow(69, 15, 115, 4, INHIBITED, EXPOSED, EXPOSED), 75, 470, 17.39, Map.of(), 10),
                new Case("Erreur : pression hors des plages du propergol", null, NARROW,
                        bates, 75, 470, 17.39, Map.of(), 10),
                new Case("Erreur : résultat NaN pendant le calcul", "KNSB_COARSE", null,
                        hollow(40, 15, 70, 2, INHIBITED, EXPOSED, EXPOSED), 40, 150, 10,
                        map("nozzleExpansionRatio", 1.6, "numberOfCalculationLine", 400), 5),
                new Case("Erreur : rod and tube trop court", "KNSB_FINE", null,
                        rodAndTube(20, 69, 40, 3, 12, EXPOSED), 75, 400, 19, Map.of(), 10)
        );
        StringJoiner json = new StringJoiner(",\n", "[\n", "\n]\n");
        for (Case c : cases) {
            json.add(run(c));
        }
        write(directory.resolve("jsrm-reference.json"), json.toString());

        List<Grain> grains = List.of(
                bates,
                hollow(30, 10, 50, 2, EXPOSED, INHIBITED, INHIBITED),
                star(69, 20, 40, 6, 3, 115, EXPOSED),
                star(50, 10, 35, 5, 1, 60, INHIBITED),
                finocyl(69, 20, 3, 50, 5, 115, 3, INHIBITED),
                finocyl(40, 12, 2, 30, 4, 20, 2, EXPOSED),
                cslot(69, 20, 4, 30, 5, 3, 115, EXPOSED),
                cslot(40, 0, 3, 15, 0, 1, 80, INHIBITED),
                moon(69, 20, 8, 3, 115, EXPOSED),
                moon(40, 15, 0, 1, 60, INHIBITED),
                rodAndTube(20, 69, 40, 3, 115, EXPOSED),
                rodAndTube(10, 50, 30, 1, 60, INHIBITED),
                endBurner(100, 69, 20, 30),
                endBurner(60, 40, 0, 0)
        );
        double[] progressions = {0, 0.001, 0.05, 0.1, 0.25, 0.333, 0.5, 0.666, 0.75, 0.9, 0.95, 0.99, 1};
        StringJoiner grainJson = new StringJoiner(",\n", "[\n", "\n]\n");
        for (Grain grain : grains) {
            GrainConfigutation g = grain.create();
            StringJoiner values = new StringJoiner(",\n      ", "[\n      ", "\n    ]");
            for (double p : progressions) {
                values.add("[" + p + ", " + g.getGrainEndSurface(p) + ", " + g.getGrainVolume(p) + ", " + g.getBurningArea(p) + "]");
            }
            grainJson.add("  {\n    \"grain\": " + grain.toJson()
                    + ",\n    \"webThickness\": " + webThickness(g)
                    + ",\n    \"xincp\": " + g.getXincp(835)
                    + ",\n    \"values\": " + values + "\n  }");
        }
        write(directory.resolve("jsrm-grain-reference.json"), grainJson.toString());
    }

    private static String webThickness(GrainConfigutation g) {
        if (g instanceof com.github.jbgust.jsrm.application.motor.grain.core.ExtrudedShapeGrain e) {
            return Double.toString(e.webThickness());
        }
        if (g instanceof com.github.jbgust.jsrm.application.motor.grain.core.RotatedShapeGrain r) {
            return Double.toString(r.webThickness());
        }
        if (g instanceof RodAndTubeGrain r) {
            return Double.toString(r.webThickness());
        }
        return "null";
    }

    private static void write(Path path, String content) throws Exception {
        Files.writeString(path, content);
        System.out.println("Écrit : " + path.toAbsolutePath().normalize());
    }

    private static Map<String, Object> map(Object... keyValues) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < keyValues.length; i += 2) {
            map.put((String) keyValues[i], keyValues[i + 1]);
        }
        return map;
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
        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("name", str(c.name()));
        fields.put("propellantType", c.propellantType() == null ? "null" : str(c.propellantType()));
        fields.put("customPropellant", c.customPropellant() == null ? "null" : propellantJson(c.customPropellant()));
        fields.put("grain", c.grain().toJson());
        fields.put("chamberDiameter", Double.toString(c.chamberDiameter()));
        fields.put("chamberLength", Double.toString(c.chamberLength()));
        fields.put("throatDiameter", Double.toString(c.throatDiameter()));
        StringJoiner config = new StringJoiner(", ", "{", "}");
        c.config().forEach((key, value) -> config.add(str(key) + ": " + value));
        fields.put("config", config.toString());

        try {
            SolidRocketMotor motor = new SolidRocketMotor(new PropellantGrain(propellant, c.grain().create()),
                    new CombustionChamber(c.chamberDiameter(), c.chamberLength()), c.throatDiameter());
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
