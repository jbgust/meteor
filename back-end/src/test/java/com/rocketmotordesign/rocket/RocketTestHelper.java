package com.rocketmotordesign.rocket;

import com.rocketmotordesign.rocket.request.NoseConeShape;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.BodyTube;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.Flight;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.MassComponent;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.RocketMotor;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;

import java.util.List;

public class RocketTestHelper {

    /**
     * Small rocket used for the hand computed Barrowman values (see StabilityCalculatorTest).
     */
    public static RocketComputationRequest getSmallRocket() {
        return new RocketComputationRequest(
                new NoseCone(NoseConeShape.CONICAL, 100, 50),
                new BodyTube(400, 40, 100),
                new FinSet(3, 60, 30, 40, 30, 0, 30),
                List.of(new MassComponent("payload", 40, 150)),
                new RocketMotor(200, 29, 100, 150, List.of(
                        new ThrustPoint(0, 0),
                        new ThrustPoint(0.05, 120),
                        new ThrustPoint(1.5, 100),
                        new ThrustPoint(1.6, 0))),
                defaultFlight());
    }

    /**
     * 54 mm rocket with a 40 mm motor, used by the controller integration tests.
     */
    public static RocketComputationRequest getDefaultRocket() {
        return new RocketComputationRequest(
                new NoseCone(NoseConeShape.OGIVE, 150, 60),
                new BodyTube(600, 54, 150),
                new FinSet(3, 120, 60, 70, 60, 0, 60),
                List.of(new MassComponent("avionics", 150, 200)),
                new RocketMotor(250, 40, 250, 150, List.of(
                        new ThrustPoint(0, 0),
                        new ThrustPoint(0.05, 200),
                        new ThrustPoint(0.8, 150),
                        new ThrustPoint(1.0, 0))),
                defaultFlight());
    }

    public static Flight defaultFlight() {
        return new Flight(1.5, 0, 0.5, 700d, 0.75, null);
    }

    public static RocketComputationRequest withFlight(RocketComputationRequest rocket, Flight flight) {
        return new RocketComputationRequest(rocket.noseCone(), rocket.bodyTube(), rocket.fins(), rocket.masses(), rocket.motor(), flight);
    }

    public static RocketComputationRequest withFins(RocketComputationRequest rocket, FinSet fins) {
        return new RocketComputationRequest(rocket.noseCone(), rocket.bodyTube(), fins, rocket.masses(), rocket.motor(), rocket.flight());
    }

    public static RocketComputationRequest withMotor(RocketComputationRequest rocket, RocketMotor motor) {
        return new RocketComputationRequest(rocket.noseCone(), rocket.bodyTube(), rocket.fins(), rocket.masses(), motor, rocket.flight());
    }

    public static RocketComputationRequest withMasses(RocketComputationRequest rocket, List<MassComponent> masses) {
        return new RocketComputationRequest(rocket.noseCone(), rocket.bodyTube(), rocket.fins(), masses, rocket.motor(), rocket.flight());
    }
}
