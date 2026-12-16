import com.google.inject.*;
import net.sf.openrocket.aerodynamics.*;
import net.sf.openrocket.logging.WarningSet;
import net.sf.openrocket.plugin.PluginModule;
import net.sf.openrocket.rocketcomponent.*;
import net.sf.openrocket.startup.*;
import java.util.*;

/** Nose cone pressure drag coefficient computed by OpenRocket, per shape, fineness ratio and Mach number. */
public class NoseDrag {
    public static void main(String[] args) throws Exception {
        GuiModule guiModule = new GuiModule();
        Application.setInjector(Guice.createInjector(guiModule, new PluginModule()));
        guiModule.startLoader();
        Thread.sleep(8000);
        double radius = 0.025;
        double[] machs = {0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 0.98, 1.0, 1.02, 1.05, 1.1, 1.15, 1.2, 1.3, 1.4, 1.5, 1.7, 2.0, 2.5, 3.0, 4.0};
        System.out.print("shape;fineness");
        for (double m : machs) System.out.printf(Locale.ROOT, ";%.2f", m);
        System.out.println();
        for (Transition.Shape shape : new Transition.Shape[]{Transition.Shape.CONICAL, Transition.Shape.OGIVE, Transition.Shape.PARABOLIC}) {
            for (double fineness : new double[]{1, 1.5, 2, 3, 4, 5, 6, 8, 10}) {
                Rocket rocket = new Rocket();
                AxialStage stage = new AxialStage();
                rocket.addChild(stage);
                NoseCone nose = new NoseCone(shape, fineness * 2 * radius, radius);
                if (shape == Transition.Shape.PARABOLIC || shape == Transition.Shape.OGIVE) nose.setShapeParameter(1.0);
                stage.addChild(nose);
                stage.addChild(new BodyTube(0.6, radius));
                rocket.enableEvents();
                FlightConfiguration config = rocket.getSelectedConfiguration();
                BarrowmanCalculator calculator = new BarrowmanCalculator();
                System.out.printf(Locale.ROOT, "%s;%.1f", shape, fineness);
                for (double m : machs) {
                    FlightConditions conditions = new FlightConditions(config);
                    conditions.setMach(m);
                    conditions.setAOA(0);
                    Map<RocketComponent, AerodynamicForces> forces = calculator.getForceAnalysis(config, conditions, new WarningSet());
                    System.out.printf(Locale.ROOT, ";%.4f", forces.get(nose).getPressureCD());
                }
                System.out.println();
            }
        }
    }
}
