import com.google.inject.Guice;
import com.google.inject.Injector;
import net.sf.openrocket.document.OpenRocketDocument;
import net.sf.openrocket.document.Simulation;
import net.sf.openrocket.file.GeneralRocketLoader;
import net.sf.openrocket.file.motor.RASPMotorLoader;
import net.sf.openrocket.motor.ThrustCurveMotor;
import net.sf.openrocket.plugin.PluginModule;
import net.sf.openrocket.rocketcomponent.FlightConfigurationId;
import net.sf.openrocket.rocketcomponent.MotorMount;
import net.sf.openrocket.rocketcomponent.Rocket;
import net.sf.openrocket.rocketcomponent.RocketComponent;
import net.sf.openrocket.simulation.FlightData;
import net.sf.openrocket.simulation.FlightDataBranch;
import net.sf.openrocket.simulation.FlightDataType;
import net.sf.openrocket.startup.Application;
import net.sf.openrocket.startup.GuiModule;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.List;
import java.util.Locale;

/**
 * Headless OpenRocket run: loads a .ork, replaces the motor by a RASP motor, runs the first simulation
 * (wind given in argument) and prints the flight data and the drag coefficients during the ascent.
 * Usage: RunOR <file.ork> <motor.eng> <wind m/s>
 */
public class RunOR {
    public static void main(String[] args) throws Exception {
        GuiModule guiModule = new GuiModule();
        Injector injector = Guice.createInjector(guiModule, new PluginModule());
        Application.setInjector(injector);
        guiModule.startLoader();
        // the motor database provider opens a Swing wait dialog while the database is loading: wait for it
        Thread.sleep(8000);

        OpenRocketDocument doc = new GeneralRocketLoader(new File(args[0])).load();
        Rocket rocket = doc.getRocket();
        FlightConfigurationId fcid = rocket.getSelectedConfiguration().getFlightConfigurationID();
        ThrustCurveMotor motor;
        try (InputStream in = new FileInputStream(args[1])) {
            motor = new RASPMotorLoader().load(in, args[1], true).get(0).build();
        }
        for (RocketComponent component : rocket) {
            if (component instanceof MotorMount mount && mount.isMotorMount()) {
                mount.getMotorConfig(fcid).setMotor(motor);
                System.out.println("motor " + motor.getDesignation() + " set on " + component.getName());
            }
        }
        Simulation simulation = doc.getSimulation(0);
        double wind = Double.parseDouble(args[2]);
        simulation.getOptions().setWindSpeedAverage(wind);
        if (wind == 0) {
            simulation.getOptions().setWindTurbulenceIntensity(0);
        }
        simulation.simulate();
        FlightData data = simulation.getSimulatedData();
        System.out.printf(Locale.ROOT, "apogee=%.2f timeToApogee=%.3f maxVelocity=%.3f maxMach=%.4f maxAcceleration=%.3f "
                        + "railExit=%.3f deploymentVelocity=%.3f groundHit=%.3f flightTime=%.3f%n",
                data.getMaxAltitude(), data.getTimeToApogee(), data.getMaxVelocity(), data.getMaxMachNumber(),
                data.getMaxAcceleration(), data.getLaunchRodVelocity(), data.getDeploymentVelocity(),
                data.getGroundHitVelocity(), data.getFlightTime());
        FlightDataBranch branch = data.getBranch(0);
        List<Double> time = branch.get(FlightDataType.TYPE_TIME);
        List<Double> altitude = branch.get(FlightDataType.TYPE_ALTITUDE);
        List<Double> velocity = branch.get(FlightDataType.TYPE_VELOCITY_Z);
        List<Double> mach = branch.get(FlightDataType.TYPE_MACH_NUMBER);
        List<Double> cd = branch.get(FlightDataType.TYPE_DRAG_COEFF);
        List<Double> friction = branch.get(FlightDataType.TYPE_FRICTION_DRAG_COEFF);
        List<Double> pressure = branch.get(FlightDataType.TYPE_PRESSURE_DRAG_COEFF);
        List<Double> base = branch.get(FlightDataType.TYPE_BASE_DRAG_COEFF);
        List<Double> mass = branch.get(FlightDataType.TYPE_MASS);
        System.out.println("time;altitude;vz;mach;cd;friction;pressure;base;mass");
        double lastTime = -1;
        for (int i = 0; i < time.size() && velocity.get(i) >= 0; i++) {
            if (time.get(i) - lastTime >= 0.1) {
                lastTime = time.get(i);
                System.out.printf(Locale.ROOT, "%.3f;%.1f;%.2f;%.4f;%.4f;%.4f;%.4f;%.4f;%.4f%n", time.get(i), altitude.get(i),
                        velocity.get(i), mach.get(i), cd.get(i), friction.get(i), pressure.get(i), base.get(i), mass.get(i));
            }
        }
    }
}
