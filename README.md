# METEOR

[![CircleCI](https://circleci.com/gh/jbgust/meteor/tree/serverless.svg?style=shield)](https://circleci.com/gh/jbgust/meteor/tree/serverless)
[![License: GPL v3](https://img.shields.io/badge/license-GPL%20v3-blue.svg)](LICENSE)

**A free, open source web app for amateur rocketry: design your rocket, power it with a commercial motor or with a
solid rocket motor of your own design, check its stability and simulate its flight.**

👉 **[rocketry.open-sky.fr](https://rocketry.open-sky.fr/)**: no account, no ads, in English, French, Italian and
Spanish.

![Thrust curve computed by METEOR](docs/images/moteur-courbe.png)

## Features

### Solid rocket motor design

- Same computation model as Richard Nakka's famous [SRM Excel file](https://www.nakka-rocketry.net/softw.html#SRM),
  ported from the [JSRM](https://github.com/jbgust/jsrm) Java library.
- Seven grain configurations: hollow cylinder (BATES), finocyl, star, moon burner, rod and tube, C-slot and end
  burner. Shaped grains use the geometric algorithm of Bill Kuker's
  [MotorSim](https://github.com/bkuker/motorsim).
- Any solid propellant: built-in propellants (KNSB, KNDX, KNER…) or your own custom propellants.
- Results: thrust curve, chamber pressure, Kn, total and specific impulse, motor class, nozzle dimensions,
  port-to-throat area ratio and warnings (low Kn, excessive pressure…).
- Comparison with a previous computation and export of the thrust curve in RASP format (`.eng`).

### Rocket design

- The rocket profile is drawn as you type: nose cone, body tube, fins, parachute and masses.
- Stability: aerodynamic center of pressure (Barrowman), center of gravity, static margin at lift-off and at burnout.
- Flight simulation: apogee, maximum velocity, launch rail exit velocity, parachute deployment and landing velocity.
  Apogee within 1% of OpenRocket on the qualification rocket.
- Any motor: designed in METEOR, imported from a `.eng` file, or a commercial motor (Aerotech, Cesaroni, Klima…) from
  the [thrustcurve.org](https://www.thrustcurve.org) catalog.
- Several simulations compared on the same chart.

![Profile and results of the demo rocket](docs/images/fusee-profil.png)

<img src="docs/images/fusee-vol.png" alt="Flight simulation: altitude and velocity over time" width="480">

### Your data stays with you

Computations run in the browser, and motors, propellants and rockets are saved there (IndexedDB). No data is sent to
a server. The **Backup** page exports and imports all your data as a JSON file, in the format described by
[`contrat/CONTRAT-EXPORT.md`](contrat/CONTRAT-EXPORT.md).

## Run it locally

Node.js 22.12 or later.

```bash
cd front-end
npm install
npm run dev          # development server
npm run lint         # ESLint
npm run test-unit    # unit tests (Vitest)
npm run build        # production build in dist/
```

End-to-end tests (Cypress) run against the build: see [`front-end/README.md`](front-end/README.md).

## Repository layout

| Folder | Content |
|---|---|
| [`front-end/`](front-end/) | The application: Vue 3, Vuetify, Pinia, ECharts, Vite. Motor computation in `src/modules/jsrm/`, rocket computation and storage in `src/modules/`. |
| [`infra/`](infra/) | Terraform infrastructure: S3, CloudFront, Cloudflare DNS. |
| [`contrat/`](contrat/) | Data export and import format, with its JSON schema. |
| [`docs/`](docs/) | [Installation and deployment](docs/installation.md) (in French). |
| [`back-end/`](back-end/) | Former Spring Boot back-end, kept but neither tested nor deployed on this branch. |

The `serverless` branch is the version without a back-end; [`SERVERLESS.md`](SERVERLESS.md) (in French) details its
technical choices. The application with a server remains on the `master` branch.

## Continuous integration and deployment

A CircleCI pipeline ([`.circleci/config.yml`](.circleci/config.yml)) runs ESLint, Vitest, the build and Cypress before
every deployment:

| Environment | Triggered by | URL |
|---|---|---|
| Production | `X.Y.Z` tag | https://rocketry.open-sky.fr |
| Pre-production | push to `main` | https://preprod.rocketry.open-sky.fr |
| Pull request | push to a branch with an open PR | `https://pr-<number>.rocketry.open-sky.fr` |

## Contributing

Issues and pull requests are welcome. For a question or a suggestion:
[meteor@open-sky.fr](mailto:meteor@open-sky.fr?subject=METEOR).

## Credits

- [Richard Nakka](https://www.nakka-rocketry.net/): the SRM computation model.
- [Bill Kuker](https://github.com/bkuker/motorsim): the shaped grain algorithm of MotorSim.
- [thrustcurve.org](https://www.thrustcurve.org): thrust curves of commercial motors.
- The [Open-Sky](https://astro-modelisme.open-sky.fr/) project: the Horizon rocket and the METEOR V3 motor of the
  demos.

## License

[GNU GPL v3](LICENSE).

> ⚠️ Making and using rocket motors is dangerous and regulated. METEOR is a computation tool: it replaces neither the
> supervision of a club nor compliance with the regulations of your country.
