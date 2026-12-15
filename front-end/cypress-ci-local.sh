#!/bin/bash

# script to simulate the way its run on CircleCI: the build is served in the Cypress container

npm run build -- --mode ci
docker run -it -v ./:/e2e -w /e2e --entrypoint bash cypress/included:16.5.0 -c '
  npx --yes serve@14 --single --no-clipboard --listen 8080 dist > /tmp/serve.log 2>&1 &
  node -e "
    const tryUrl = n => fetch(\"http://localhost:8080/\").then(() => process.exit(0))
      .catch(() => n > 0 ? setTimeout(() => tryUrl(n - 1), 1000) : process.exit(1))
    tryUrl(60)
  " || { cat /tmp/serve.log; exit 1; }
  cypress run --config baseUrl=http://localhost:8080 "$@"
' cypress-ci-local "$@"
