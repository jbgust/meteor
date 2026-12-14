#!/bin/bash

# script to simulate the way its run on CircleCI (Vite proxies /api to the local back-end on localhost:8090,
# started with: cd ../back-end && ./mvnw -q package -DskipTests && java -cp target/RocketMotorDesign-lambda.jar com.rocketmotordesign.local.LocalServer)

npm run dev -- --port 8081 --host 0.0.0.0 &
docker run -it -v ./:/e2e -w /e2e cypress/included:16.5.0 run --config baseUrl=http://172.17.0.1:8081 --spec ./cypress/e2e/IT/exportRASP.cy.js
fuser -k 8081/tcp
