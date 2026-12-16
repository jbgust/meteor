import com.google.inject.*;
import net.sf.openrocket.aerodynamics.*;
import net.sf.openrocket.document.OpenRocketDocument;
import net.sf.openrocket.file.GeneralRocketLoader;
import net.sf.openrocket.logging.WarningSet;
import net.sf.openrocket.plugin.PluginModule;
import net.sf.openrocket.rocketcomponent.*;
import net.sf.openrocket.startup.*;
import java.io.File;
import java.util.*;

/** Drag of each component of a .ork rocket computed by OpenRocket, per Mach number. Usage: HorizonDrag <file.ork> [velocity factor] */
public class HorizonDrag {
    public static void main(String[] args) throws Exception {
        GuiModule guiModule = new GuiModule();
        Application.setInjector(Guice.createInjector(guiModule, new PluginModule()));
        guiModule.startLoader();
        Thread.sleep(8000);
        OpenRocketDocument doc = new GeneralRocketLoader(new File(args[0])).load();
        FlightConfiguration config = doc.getRocket().getSelectedConfiguration();
        BarrowmanCalculator calculator = new BarrowmanCalculator();
        System.out.println("mach;total;friction;pressure;base;component pressure/base");
        for (double mach : new double[]{0.3, 0.5, 0.7, 0.8, 0.9, 0.95, 1.0, 1.05, 1.1, 1.2, 1.3, 1.5, 1.7, 1.87, 2.0, 2.5, 3.0}) {
            FlightConditions conditions = new FlightConditions(config);
            conditions.setMach(mach);
            conditions.setAOA(0);
            Map<RocketComponent, AerodynamicForces> forces = calculator.getForceAnalysis(config, conditions, new WarningSet());
            AerodynamicForces total = calculator.getAerodynamicForces(config, conditions, new WarningSet());
            StringBuilder parts = new StringBuilder();
            for (Map.Entry<RocketComponent, AerodynamicForces> e : forces.entrySet()) {
                if (e.getKey() instanceof Rocket || e.getKey() instanceof AxialStage) continue;
                AerodynamicForces f = e.getValue();
                if (Math.abs(f.getPressureCD()) + Math.abs(f.getBaseCD()) > 1e-5)
                    parts.append(String.format(Locale.ROOT, " %s=%.4f/%.4f", e.getKey().getName(), f.getPressureCD(), f.getBaseCD()));
            }
            System.out.printf(Locale.ROOT, "%.2f;%.4f;%.4f;%.4f;%.4f;%s%n", mach, total.getCD(), total.getFrictionCD(),
                    total.getPressureCD(), total.getBaseCD(), parts);
        }
    }
}
