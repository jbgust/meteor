// English messages: the reference for every key (the other languages must have the same keys).
// vue-i18n syntax: {name} is a parameter, the characters { } @ $ | must not be used as plain text.
export default {
    common: {
        close: 'Close',
        save: 'Save',
        cancel: 'Cancel',
        reset: 'Reset',
        delete: 'Delete',
        edit: 'Edit',
        yes: 'Yes',
        no: 'No',
        help: 'Help',
        export: 'Export',
        actions: 'Actions',
        name: 'Name',
        description: 'Description',
        signIn: 'Sign in',
        signUp: 'Sign up',
        signOut: 'Sign out',
        contact: 'Contact',
        areYouSure: 'Are you sure ?',
        newBadge: 'new',
        comingSoon: 'Coming soon',
        deleteTitle: 'Delete "{name}"'
    },
    language: {
        label: 'Language'
    },
    nav: {
        home: 'Home',
        homeAria: 'Meteor home',
        motorDesign: 'Motor design',
        demo: 'Demo',
        learn: 'Learn rocketry',
        subtitle: 'Solid rocket motor design',
        rocketDesign: 'Rocket design',
        migrationMail: 'Migration mail'
    },
    footer: {
        tagline: 'Meteor · free solid rocket motor design, powered by {jsrm}',
        openSource: 'Open source'
    },
    session: {
        expiredTitle: 'Token expired',
        expiredText: 'To continue using METEOR, please sign in.'
    },
    userDataExport: {
        action: 'Export my data',
        hint: 'Download my propellants, motors and rockets in a JSON file',
        error: 'The export failed. Try again, or write to us at meteor{\'@\'}open-sky.fr.',
        skipped: '{value} item(s) could not be exported: write to us at meteor{\'@\'}open-sky.fr to get them back.'
    },
    migration: {
        title: 'METEOR is moving',
        text: 'The new version of METEOR is available at {link}. It works without an account: your propellants, motors and rockets are saved in your browser.',
        loggedHint: 'To keep your data, export it here, then import the file on the Backup page of the new version.',
        anonymousHint: 'You have an account? Sign in to export your data and import it into the new version.',
        open: 'Go to the new version',
        importIntoNewVersion: 'Import into the new version',
        procedureTitle: 'How to move your data',
        step1: 'Export your data: a JSON file with your propellants, motors and rockets is downloaded.',
        step2: 'Open the Backup page of the new version: {link}',
        step3: 'Import the downloaded file there: your data is saved in your browser.',
        dontShowAgain: 'Do not show again',
        close: 'Close'
    },
    adminMigrationMail: {
        title: 'Migration mail',
        intro: 'Mail announcing the new version, with the procedure to move the data, in English, French, Spanish and Italian. It goes to the valid and not banned accounts, by batches: the server remembers who received it, so nobody receives it twice.',
        progress: '{value} sent out of {max} accounts',
        remaining: '{value} accounts still to notify',
        done: 'All the accounts have received the mail.',
        endDateTitle: 'End of service of METEOR',
        endDate: 'End of service date',
        endDateHint: 'Written in the mail in each language. Keep the same date for every batch.',
        endDatePast: 'The date cannot be in the past',
        endDateMissing: 'Enter the end of service date of METEOR to see the mail and send it.',
        batchTitle: 'Send to the users',
        batchSize: 'Mails per batch',
        batchHint: 'Between 1 and {max}: stay under the quota of the mail server',
        batchSend: 'Send the next batch',
        batchSent: '{value} mail(s) sent.',
        batchFailed: '{value} mail(s) failed: these users stay in the list for the next batch.',
        confirmTitle: 'Send the mail?',
        confirmText: 'The mail will be sent to {value} user(s), with the end of service date {name}. They will not receive it again.',
        confirm: 'Send',
        cancel: 'Cancel',
        testTitle: 'Send a test',
        testReceiver: 'Email address',
        testSend: 'Send the test',
        testSent: 'Test sent to {name}.',
        preview: 'Preview',
        subject: 'Subject',
        previewHint: 'The logo is attached to the real mail: it does not show in the preview.',
        loadError: 'The mail could not be loaded.',
        sendError: 'Sending failed. Check the logs of the server.'
    },
    home: {
        chip: 'Free · Open source · Based on JSRM',
        title: 'Design your {highlight}',
        titleHighlight: 'solid rocket motor',
        subtitle: 'Meteor is a modern and free application that helps you to design your motor: pick a propellant and a grain, get thrust, pressure and the optimal nozzle in seconds.',
        tryIt: 'Try it!',
        viewDemo: 'View demo',
        signup: 'No account yet? {link} to save your motors and propellants.',
        signupLink: 'Sign up for METEOR',
        grainCaption: 'Finocyl grain · burn simulation',
        stats: {
            grains: 'grain configurations',
            any: 'Any',
            anyLabel: 'solid propellant',
            free: 'free, no ads'
        },
        revival: {
            eyebrow: 'Good news',
            title: 'Saved by AI: Meteor keeps flying!',
            text: 'Meteor was due to shut down at the end of 2026. Thanks to AI, the project has been saved: its maintenance and development are now carried out with the help of AI, so Meteor will keep helping you design your motors.',
            access: 'The <b>access terms</b> of the application will change. More details will be published here soon.'
        },
        why: 'Why using it?',
        whyTitle: 'Everything you need to design your motor',
        features: {
            free: { title: 'Free', text: 'It\'s free, why taking a paid solution?' },
            reliable: { title: 'Reliable results', text: 'Meteor uses the same calculation model as the famous <a href="https://www.nakka-rocketry.net/softw.html#SRM" target="_blank">SRM Excel file</a>' },
            propellant: { title: 'Any propellant', text: 'Compatible with any solid propellant' },
            grains: { title: 'Multiple grain configurations', text: 'C slot, end burner, finocyl, hollow cylinder, moon burner, rod and tube, star' },
            easy: { title: 'Easy to use', text: 'Fill the form, submit, read the thrust curve.' },
            save: { title: 'Save your work', text: 'Keep your motors and custom propellants in your account.' },
            nozzle: { title: 'Optimal nozzle design', text: 'By default Meteor computes the best nozzle expansion ratio' },
            advanced: { title: 'Advanced configuration', text: 'Tweak computation model with an advanced configuration' },
            dimensioning: { title: 'Nozzle dimensioning tool', text: 'Get the convergent and divergent lengths of your nozzle.' }
        },
        rocket: {
            eyebrow: 'New module',
            title: 'Rocket design',
            text: 'Build the rocket around your motor: nose cone, body tube, fins and masses. Meteor checks its stability and simulates its flight with the thrust curve of the motor you designed.',
            points: {
                stability: 'Stability: center of pressure (Barrowman), center of gravity and stability margin at liftoff and burnout',
                flight: 'Flight simulation: apogee, max velocity, rail exit velocity, parachute deployment and landing velocity',
                motor: 'Uses the thrust curve and the propellant mass of your Meteor motor',
                qualified: 'Results checked against OpenRocket: apogee within 1 %'
            },
            viewDemo: 'View demo',
            caption: 'Horizon · Meteor V3 F54 motor'
        },
        roadmap: 'Roadmap',
        nextFeatures: 'Next features',
        roadmapItems: {
            erosive: 'Erosive burning design helper',
            compare: 'Comparison of multiple motor configurations on one same graph',
            optimization: 'Automatic optimization of the configuration (ex: finding best grain core diameter)'
        },
        requestFeature: 'Request new feature',
        about: {
            eyebrow: 'About JSRM',
            title: 'Java Solid Rocket Motor',
            library: 'Meteor uses <a href="https://github.com/jbgust/jsrm" target="_blank">JSRM library</a> as computation model.',
            anyPropellant: 'It works with any solid propellant',
            manyGrains: 'It works with many grain configuration',
            nakka: 'JSRM is the Java implementation of SRM Excel file made By <a href="https://www.nakka-rocketry.net/author.html" target="_blank">Richard Nakka</a>.'
        }
    },
    news: {
        releaseNotes: 'Release notes',
        whatsNew: 'What\'s new!'
    },
    learn: {
        eyebrow: 'Resources',
        title: 'Learn rocketry',
        subtitle: 'Videos, articles and experiments from the amateur rocketry community.',
        explore: 'Explore',
        youtube: 'Youtube',
        rocketeerTitle: 'The Rocketeer',
        rocketeerText: '🚀 Welcome to The Rocketeer! 🚀<br/>I\'m Chuck, a passionate hobbyist and Tripoli Level 2 rocketeer with a love for designing, building, and launching model rockets. On this channel, you\'ll find a mix of DIY rocket projects, including custom designs like my latest creation, the Avenger, tutorials, experiments, and thrilling launch footage.',
        nakkaTitle: 'Richard Nakka\'s Experimental Rocketry',
        nakkaText: 'This web site is devoted to the exciting activity of Amateur Experimental Rocketry !<br/>My goal in producing this web site is to share experiences, ideas and technical details of Amateur Experimental Rocketry with others around the world who have a similar interest. It is also my dream to help inspire a future generation of rocket engineers and scientists who will some day take us to Mars and beyond...',
        openSkyTitle: 'Astromodélisme — Open-Sky',
        openSkyText: 'Homemade rockets, motors and flight electronics (2016 – 2024).<br/>Two rocket programmes (Zephyr, Horizon), three generations of hand-made solid-propellant motors (ChoKno, METEOR, HPRM) tested on a thrust bench, a home-built flight electronics chain, FreeCAD plans, OpenRocket simulations and a log of 40 recorded flights. The site is in French.'
    },
    tool: {
        newMotor: 'New motor',
        duplicate: 'Duplicate current motor',
        openMotor: 'Open motor',
        metric: 'METRIC',
        imperial: 'IMPERIAL',
        documentation: 'Documentation',
        defaultUnitInfo: 'By default you are on metric units. You can change it above.',
        unitChangeInfo: 'Changing unit <b>doesn\'t convert values</b> in the form. Please check your values even in <b>advanced settings</b> and your <b>custom propellant</b>.',
        demoBanner: 'Demo motor, read only',
        tryIt: 'Try it !',
        results: 'Results',
        motorPerformance: 'Motor performance',
        hidePerformance: 'Hide performance',
        showPerformance: 'Show performance',
        restoreLast: 'Restore last motor configuration',
        compareMotors: 'Compare motors',
        compareTooltip: 'Compare with previous motor',
        removeReference: 'Remove reference',
        useAsReference: 'Use as reference',
        referenceTooltip: 'Use this motor as a reference for all comparisons, instead of using the engine from the previous computation.',
        simulation: 'Simulation',
        thrustCurve: 'Thrust curve',
        propellantDeleted: 'You have deleted the propellant for this motor, please choose a new one',
        motorNotFound: 'This motor no longer exists',
        motorInvalid: 'Your motor "{name}" is invalid',
        motorSaved: 'Motor saved',
        saveFailed: 'Saving failed due to unkonw reason! Please contact the support.',
        duplicateName: 'You can\'t have two motors with the same name, please change it to before save as new motor'
    },
    motor: {
        section: 'Motor',
        sectionPropellant: 'Propellant & chamber',
        name: 'Motor name',
        propellant: 'Propellant:',
        managePropellant: 'Manage propellant',
        chamberDiameter: 'Combustion chamber diameter',
        chamberLength: 'Combustion chamber length',
        chamberLengthHint: 'From bulkhead to throat',
        throatDiameter: 'Throat diameter',
        nameExists: 'A motor already own this name, please change it.'
    },
    propellantNames: {
        KNSB_FINE: 'Sorbitol (KNSB - oxidizer finely milled)',
        KNSB_COARSE: 'Sorbitol (KNSB - oxidizer lightly milled)',
        KNSU: 'Sucrose (KNSU)',
        KNDX: 'Dextrose (KNDX)',
        KNER_COARSE: 'Erythritol (KNER - oxidizer lightly milled)',
        KNMN_COARSE: 'Mannitol (KNMN - oxidizer lightly milled)',
        KNXY: 'Xylitol (KNXY)',
        KNFR: 'Fructose (KNFR)',
        KNPSB: 'Potas. nitrate+perchlorate (KNPSB)'
    },
    grain: {
        section: 'Grain',
        configuration: 'Grain configuration',
        howTo: 'How configuring grain?',
        types: {
            C_SLOT: 'C slot',
            END_BURNER: 'End burner',
            FINOCYL: 'Finocyl',
            HOLLOW: 'Hollow cylinder',
            MOON_BURNER: 'Moon burner',
            ROD_TUBE: 'Rod and tube',
            STAR: 'Star'
        },
        surfaces: {
            exposed: 'Exposed',
            inhibited: 'Inhibited'
        },
        coreDiameter: 'Grain core diameter',
        outerDiameter: 'Grain outer diameter',
        segmentLength: 'Grain segment length',
        numberOfSegments: 'Number of segments',
        coreSurface: 'Core surface',
        outerSurface: 'Outer surface',
        endsSurface: 'Ends surface',
        core: 'Core diameter',
        finWidth: 'Fin width',
        finDiameter: 'Fin diameter',
        finCount: 'Number of fin',
        innerDiameter: 'Inner diameter',
        starDiameter: 'Star diameter',
        branches: 'Number of branches',
        holeDiameter: 'Hole diameter',
        holeDepth: 'Hole depth',
        coreOffset: 'Core offset',
        slotWidth: 'Slot width',
        slotDepth: 'Slot depth',
        slotOffset: 'Slot offset',
        rodDiameter: 'Rod diameter',
        tubeOuterDiameter: 'Tube outer diameter',
        tubeInnerDiameter: 'Tube inner diameter'
    },
    preview: {
        crossSection: 'Cross-section',
        crossSectionAria: '{grain} cross-section',
        sideCut: 'Side cut (nozzle side →)',
        sideAria: 'End burner longitudinal section',
        play: 'Play burn animation',
        pause: 'Pause burn animation',
        webBurnt: 'Web burnt: {burnt} / {web} {unit} ({percent}%)',
        noExposedSurface: 'No exposed surface in the cross-section: nothing to animate.',
        fillDimensions: 'Fill in the grain dimensions to see its shape.',
        chamberLine: 'Dashed line: combustion chamber',
        warnings: {
            coreTooLarge: 'Core diameter must be smaller than outer diameter',
            finTooLarge: 'Fin diameter must be smaller than outer diameter',
            starTooLarge: 'Star diameter must be smaller than outer diameter',
            holeTooLarge: 'Hole diameter must be smaller than outer diameter',
            holeTooDeep: 'Hole depth is longer than the segment',
            coreOffsetTooLarge: 'Core (diameter + offset) goes past the outer diameter',
            slotTooDeep: 'Slot depth is larger than outer diameter',
            tubeInnerTooLarge: 'Tube inner diameter must be smaller than tube outer diameter',
            rodTooLarge: 'Rod diameter must be smaller than tube inner diameter',
            grainTooLarge: 'Grain is larger than the combustion chamber'
        }
    },
    run: {
        advanced: 'Advanced configuration',
        submit: 'Submit',
        failed: 'Computation failed',
        readDocumentation: 'Read documentation',
        inProgress: 'Computation in progress ...',
        unknownError: 'Computation failed due to unknown error',
        serverBusyTitle: 'Server busy',
        serverBusy: 'METEOR is busy: many motors are being computed right now.',
        serverBusyDetail: 'Star, finocyl, C-slot, moon burner and end burner grains are computed one after the other to protect the server, and the waiting queue is full. Your motor is fine: please try again in a few moments.',
        dimensionsError: 'The \'combustion chamber length\' should be >= \'grain segment length\' times \'number of segment\'. Otherwise your grain configuration will not fit into your motor. Increase your combustion chamber length and/or decrease : grain segment length, number of segment.'
    },
    advanced: {
        title: 'Advanced settings',
        densityRatio: 'Propellant density ratio:',
        nozzleErosion: 'Nozzle erosion:',
        combustionEfficiency: 'Combustion efficiency ratio:',
        ambientPressure: 'Ambiant pressure:',
        erosiveThreshold: 'Erosive burning area ratio threshold:',
        erosiveVelocity: 'Erosive burning velocity coefficient:',
        nozzleEfficiency: 'Nozzle efficiency:',
        optimalNozzle: 'Optimal nozzle design',
        expansionRatio: 'Nozzle expansion ratio:',
        discard: 'Discard'
    },
    performance: {
        class: 'Class',
        thrustTime: 'Thrust time',
        maxThrust: 'Max thrust',
        totalImpulse: 'Total impulse',
        specificImpulse: 'Specific impulse',
        maxPressure: 'Max pressure',
        averagePressure: 'Average pressure',
        exitSpeed: 'Nozzle exit speed',
        grainMass: 'Initial grain mass',
        before: 'Before: {value}',
        portThroat: 'Your port-to-throat ratio is {ratio}, it can be a problem',
        portThroatTip: 'Enlarging the core is a good way to solve this problem. Except for extreme L/D ratio motors, no part of the core should be less than the diameter of the nozzle throat.',
        lowKn: 'Low KN.',
        lowKnTip: 'KN is ratio between burn area and throat area. With low KN the result is approximate and the motor may be subject of chuffing. To increase it you can use a larger grain core diameter and/or decrease the throat diameter.',
        optimalNozzle: 'Optimally designed nozzle with an expansion ratio of {ratio}'
    },
    nozzle: {
        button: 'Nozzle design',
        title: 'Nozzle design tool',
        formInvalid: 'The form should be valid to close the dialog',
        convergenceAngle: 'Convergence angle',
        divergenceAngle: 'Divergence angle',
        convergenceLength: 'Convergence length:',
        divergenceLength: 'Divergence length:',
        exitDiameter: 'Nozzle exit diameter:',
        legend: 'Legend',
        close: 'close'
    },
    rasp: {
        title: 'RASP export',
        motorDiameter: 'Motor diameter:',
        motorLength: 'Motor length:',
        motorWeight: 'Motor weight:',
        delay: 'Delay:',
        delayHint: 'This is the list of available delays, separated by dashes. If the motor has an ejection charge but no delay use "0" and if it has no ejection charge at all use "P" (plugged).',
        invalidFormat: 'Invalid format. {hint}',
        exportFailed: 'Export fail due to unknown error'
    },
    motors: {
        title: 'Rocket motors',
        run: 'Run computation',
        loadFailed: 'Failed to retrieve motor list',
        deleteFailed: 'Delete action failed'
    },
    propellants: {
        title: 'Propellants',
        newPropellant: 'New propellant',
        deleteText: 'If motors use this propellant, you will have to choose another one to use them. Do you really want to delete it?',
        loadFailed: 'Failed to retrieve propellant list',
        deleteFailed: 'Delete action failed'
    },
    propellantEditor: {
        title: 'Custom propellant',
        unit: 'Unit',
        metric: 'Metric',
        imperial: 'Imperial',
        name: 'Propellant name',
        specificHeatRatio: 'Specific heat ratio',
        density: 'Density',
        molarMass: 'Molar mass',
        molarMassHint: 'Try 45 if you don\'t know this value',
        useComplexBurnRate: 'Use complexe burnrate coeff and pressure exponent',
        burnRateCoefficient: 'Burn rate coefficient',
        pressureExponent: 'Pressure exponent',
        burnRateHint: 'Value is different between SI and Imperial',
        setChamberTemperature: 'Set chamber temperature',
        cstar: 'C*',
        chamberTemperature: 'Chamber temperature',
        useK2ph: 'Use specific heat ratio for two-phase flow',
        k2phHint: 'Specific heat ratio for two-phase flow',
        nameExists: 'A propellant already own this name, please change it.',
        defaultName: 'My propellant',
        saveFailed: 'Save failed due to unknown reason. Please contact the support.',
        duplicateName: 'You can\'t have two propellants with the same name, please change it to before save',
        formInvalid: 'the form is not valid'
    },
    burnData: {
        title: 'Burn data editor',
        fromPressure: 'From pressure (included):',
        toPressure: 'To pressure (excluded):',
        burnRateCoefficient: 'Burn rate coefficient:',
        pressureExponent: 'Pressure exponent:',
        toGreaterThanFrom: '\'To pressure\' should be greater than \'From pressure\'',
        infoNoOverlap: 'Pressure intervals must not overlap.',
        infoNotCovered: 'If combustion chamber encounters a value that is not covered by your data, the calculation will fail.',
        infoBounds: 'Provide upper and lower pressure bounds that encompass the pressure range encountered by your motor.',
        invalid: 'Your burn rate data should not be empty or has incorrect values.',
        noData: 'No burn rate data',
        add: 'add',
        range: '{from} to {to} {unit}',
        pressure: 'Pressure',
        coefficient: 'Burn rate coeff.',
        exponent: 'Pressure exp.'
    },
    chart: {
        burnTime: 'Burn time (sec.)',
        kn: 'KN',
        pressure: 'Chamber pressure',
        massFlowRate: 'Mass flow rate',
        grainMass: 'Grain mass',
        thrust: 'Thrust',
        previous: 'Previous {name}',
        loading: 'Loading result...',
        exportChart: 'Export chart'
    },
    help: {
        eyebrow: 'Documentation',
        close: 'Close',
        title: 'Meteor Manual',
        contents: 'Contents',
        sections: {
            start: 'Getting started',
            propellant: 'Propellants',
            grains: 'Grain configurations',
            results: 'Results',
            nozzle: 'Nozzle',
            advanced: 'Advanced settings',
            save: 'Save, open and units',
            rasp: 'RASP export and OpenRocket'
        },
        start: {
            intro: 'Meteor computes the performance of a solid rocket motor from its propellant, its grain and its nozzle throat, with the model of Richard Nakka\'s SRM Excel file (JSRM library).',
            steps: {
                propellant: 'Choose a <b>propellant</b>: a built-in one or your own custom propellant.',
                chamber: 'Enter the <b>combustion chamber</b> diameter and length (from the bulkhead to the throat) and the <b>throat diameter</b> of the nozzle.',
                grain: 'Choose the <b>grain configuration</b> and fill its dimensions: the preview draws the grain as you type.',
                compute: 'Click <b>Submit</b> to compute the motor.',
                results: 'Read the <b>results</b>: motor class, thrust curve, pressure, warnings and nozzle dimensions.',
                save: '<b>Save</b> your motor in your account, compare it with the previous one or export it to RASP.'
            },
            rocket: 'Once your motor is computed, the Rocket design screen uses its thrust curve and propellant mass to check the stability of your rocket and simulate its flight.'
        },
        propellant: {
            builtIn: 'Built-in propellants, with the burn rate data of Richard Nakka:',
            customTitle: 'Custom propellants',
            custom: 'With Manage propellant, create your own propellant: density, specific heat ratio, molar mass (try 45 if you don\'t know it), chamber temperature or C*, burn rate coefficient and pressure exponent. The values are saved in your account.',
            burnRate: 'When the burn rate law changes with the pressure, use the complex burn rate: one burn rate coefficient and pressure exponent per pressure interval. The intervals must not overlap and must cover all the pressures reached in the chamber, otherwise the computation fails. The burn rate coefficient is not the same in SI and in Imperial units.'
        },
        grains: {
            intro: 'The grain is made of one or more segments of the same shape, placed in the combustion chamber. Their total length must not exceed the chamber length.',
            motorAlt: 'Motor: combustion chamber, grain segments and nozzle',
            preview: 'The preview draws the cross-section of the grain as you fill the form, and its animation shows how the grain burns.',
            surfacesTitle: 'Burning surfaces',
            surfaces: 'When a surface is \'Exposed\', it burns. When it is \'Inhibited\' (covered with a liner or glued to the casing), it does not burn.',
            outerSurface: 'Outer surface',
            endSurface: 'End surfaces',
            coreSurface: 'Core surface'
        },
        grainTexts: {
            hollow: 'Cylinder with a central core (BATES grain when the ends are exposed): the simplest grain to cast, with a fairly neutral thrust.',
            finocyl: 'Core with fins (slots) around it: the fins increase the burning surface at ignition and give a high initial thrust.',
            star: 'Star shaped core: outer and inner diameters, star diameter (tips of the branches) and number of branches. It gives a nearly constant burning surface.',
            moonburner: 'Hollow cylinder whose core is offset from the axis: a long, decreasing thrust, often used for sustainer motors.',
            rodTube: 'A tube and a rod placed in its center burn at the same time: the burning surface stays nearly constant.',
            cSlot: 'Grain with a longitudinal slot, with or without a central core: the slot increases the initial burning surface.',
            endburner: 'The grain burns from its aft end, like a cigarette: low thrust during a long time. A hole can be drilled in the end to increase the initial thrust.'
        },
        results: {
            intro: 'After the computation, Meteor shows the motor performance:',
            items: {
                class: 'Letter of the total impulse class followed by the average thrust in newtons, for example H190.',
                totalImpulse: 'Integral of the thrust over the burn time.',
                specificImpulse: 'Total impulse divided by the propellant weight: the efficiency of the propellant and the nozzle.',
                thrust: 'Highest thrust of the curve.',
                pressure: 'Highest chamber pressure: check that your casing and closures withstand it with a safety margin.',
                exitSpeed: 'Speed of the gases at the nozzle exit, in Mach.',
                grainMass: 'Mass of propellant at ignition.'
            },
            charts: 'The chart shows the thrust, the chamber pressure, the KN, the mass flow rate and the grain mass versus time. You can export the chart.',
            compare: 'Each computation is compared with the previous one: the previous values are shown next to the new ones and on the chart. Use a motor as a reference to compare all the following computations with it.',
            warningsTitle: 'Warnings',
            portThroatTitle: 'Port-to-throat ratio.'
        },
        nozzle: {
            optimal: 'By default, Meteor computes the optimal expansion ratio of the nozzle for the ambient pressure, and the nozzle exit diameter. You can set your own expansion ratio in the advanced settings.',
            tool: 'The Nozzle design tool gives the convergence and divergence lengths of your nozzle from their angles.'
        },
        advanced: {
            intro: 'The advanced settings adjust the computation model. Keep the default values if you don\'t know them.',
            setting: 'Setting',
            defaultValue: 'Default',
            description: 'Description',
            items: {
                densityRatio: 'Ratio between the real density of your grain and the ideal density of the propellant (air bubbles, casting quality).',
                combustionEfficiency: 'Part of the theoretical energy actually released by the combustion.',
                nozzleEfficiency: 'Losses of the nozzle: divergence, friction, two-phase flow.',
                nozzleErosion: 'Increase of the throat diameter during the burn.',
                ambientPressure: 'Pressure around the nozzle exit: 0.101 MPa at sea level.',
                erosiveThreshold: 'Port-to-throat area ratio below which erosive burning is computed.',
                erosiveVelocity: 'Strength of the erosive burning, 0 to ignore it.',
                optimalNozzle: 'Compute the optimal expansion ratio. Uncheck it to enter your own nozzle expansion ratio.'
            }
        },
        save: {
            account: 'Sign up to save your motors and your custom propellants in your account and open them from any computer.',
            actions: 'The toolbar creates a new motor, duplicates, opens and saves the current one. Restore last motor configuration brings back the motor of your previous computation.',
            units: 'Choose METRIC or IMPERIAL units above the form. Changing the unit <b>doesn\'t convert the values</b> already entered: check them, in the advanced settings and in your custom propellants too.'
        },
        rasp: {
            intro: 'The RASP export saves the thrust curve of your motor in a .eng file, used by other applications like <a href="https://openrocket.info/" target="_blank">OpenRocket</a>, a free model rocket simulator.',
            fields: 'Enter the motor diameter, length and total weight (casing and propellant) and the available delays: dashes between the delays, 0 for an ejection charge without delay, P for a plugged motor.',
            import: 'In OpenRocket, add the folder containing your .eng file to the user-defined thrust curves in the preferences: your motor is then available in the motor list.',
            format: 'More information about the RASP format:'
        }
    },
    rocketHelp: {
        title: 'Rocket design manual',
        sections: {
            start: 'Getting started',
            conventions: 'Conventions',
            structure: 'Structure',
            motor: 'Motor',
            flight: 'Flight',
            results: 'Results',
            model: 'Model and limits'
        },
        start: {
            intro: 'Rocket design builds a single stage rocket around the motor computed in Motor design, checks its stability and simulates its flight.',
            steps: {
                motor: 'Compute a <b>motor</b> in Motor design, or open a saved rocket.',
                structure: 'Describe the <b>structure</b>: nose cone, body tube and fins, with their mass.',
                masses: 'Add the <b>other masses</b> (parachute, electronics, payload) at their position.',
                flight: 'Set the <b>flight</b>: launch rail, drag coefficient, parachute and its deployment.',
                results: 'The <b>results</b> are computed automatically after each change: stability, apogee, velocities and warnings.',
                save: '<b>Save</b> the rocket in your account to open it again later.'
            }
        },
        conventions: {
            units: 'Lengths are in millimeters and masses in grams, except the rail length and the site altitude, in meters.',
            positions: 'Positions are measured from the nose tip. The masses are placed at their center of gravity.',
            motor: 'The aft end of the motor is flush with the aft end of the body tube.',
            diameter: 'The body tube outer diameter is the reference diameter of the rocket: the stability margin is given in calibers of this diameter. The motor diameter can be equal to it (minimum diameter rocket).'
        },
        structure: {
            noseCone: 'Tangent ogive, conical or parabolic, with its length and mass. Its center of gravity is computed as a thin shell.',
            bodyTube: 'Length, outer diameter and mass of the tube. Its center of gravity is at the middle of the tube. If your rocket has several tubes, enter their total length with a zero mass and add the mass of each tube as an other mass at its own center of gravity.',
            fins: 'Trapezoidal fins, from 3 to 8. The mass is the mass of the whole fin set.',
            noseSide: 'nose',
            masses: 'Parachute, electronics, couplers, payload: enter each mass at the position of its center of gravity. They are drawn on the rocket and move its center of gravity.'
        },
        motor: {
            curve: 'The thrust curve and the propellant mass come from Motor design: use the motor of your last computation or edit the saved motor of the rocket.',
            dimensions: 'Enter the length, the diameter and the dry mass of the motor (casing, nozzle, closures): they are not computed by Motor design.'
        },
        flight: {
            railLengthInMeter: 'Length of the launch rail or rod: the rocket is guided until it leaves it.',
            launchAltitudeInMeter: 'Altitude of the launch site, for the air density (ISA standard atmosphere).',
            dragCoefficient: 'Drag coefficient of the rocket at low speed (Mach 0.3). Usually 0.4 to 0.6: OpenRocket gives it for your rocket. Above, its variation with the Mach number is added automatically.',
            parachuteDiameter: 'Empty when there is no parachute.',
            parachuteDragCoefficient: 'About 0.8 for a round parachute.',
            ejectionDelayInSecond: 'Delay before the deployment of the parachute. Empty: deployment at apogee.',
            burnout: 'pyrotechnic delay of the motor, the delay starts at burnout.',
            apogee: 'altimeter, the delay starts at apogee.'
        },
        results: {
            stabilityMargin: 'Distance between the center of gravity and the center of pressure, in calibers. Between 1 and 3 calibers the rocket is stable, below 1 it is unstable, above 3 it is overstable and weathercocks into the wind. The margin at burnout is given too.',
            cp: 'Center of pressure, computed with the Barrowman equations (nose cone and fins).',
            liftoffCg: 'Center of gravity with the full motor. It moves forward during the burn.',
            apogee: 'Highest altitude above the launch site, and the time to reach it.',
            maxVelocity: 'Highest velocity and Mach number. Above Mach 0.8 the drag rise is estimated: results are less accurate.',
            railExitVelocity: 'Velocity when the rocket leaves the rail: at least 15 m/s for a stable flight.',
            optimalEjectionDelay: 'Delay between burnout and apogee: the best motor delay. The parachute should open below 20 m/s.',
            groundHitVelocity: 'Descent velocity under parachute: 7 m/s at most.',
            warnings: 'Warnings explain what to change when a value is out of these limits.'
        },
        model: {
            stability: 'Stability: Barrowman equations for the nose cone and the fins (the body tube has no normal force), at zero angle of attack.',
            flight: 'Flight: vertical simulation with one degree of freedom, Runge-Kutta 4 integration, ISA standard atmosphere, propellant mass consumed in proportion to the impulse.',
            drag: 'Drag: the drag coefficient entered up to Mach 0.3, then its variation with the Mach number computed as in OpenRocket: nose cone wave drag, base drag, fin pressure drag (thickness and cross section) and skin friction decrease.',
            limits: 'Not simulated: wind, angle of attack, rocket attitude, supersonic stability. Check your rocket with a dedicated tool before flying.',
            qualificationTitle: 'Comparison with OpenRocket',
            qualification: 'The algorithms are checked against an OpenRocket simulation of the Horizon rocket with the METEOR V3 F54 motor (the rocket of the demo): the results are within a few percent.',
            descent: 'Before the deployment, OpenRocket simulates the rocket falling with an angle of attack, which slows it down: the deployment velocity computed by Meteor is a bit higher (20.6 m/s against 19.3 m/s).'
        }
    },
    auth: {
        email: 'E-mail',
        password: 'Password',
        confirmPassword: 'Confirm password',
        signinTitle: 'Sign in to METEOR',
        createAccountLink: 'Create an account',
        forgotPassword: 'Forgot password?',
        authenticationFailed: 'Authentication failed',
        tooManyRequests: 'Too many attempts, please wait a few minutes before trying again.',
        signupTitle: 'Create an account',
        createAccount: 'Create account',
        activationSent: 'An activation link has been sent to your address. Also please check the Spam folder in your mailbox.',
        resetTitle: 'Reset your password',
        resetSent: 'If an account exists for this address, a reset link has been sent to it. Also please check the Spam folder in your mailbox.',
        resetFailed: 'Failed to send reset link, please double check your email. If the problem persist please contact us.',
        accountValidated: 'Your account has been validated',
        tokenNotFound: 'Token not found',
        passwordChanged: 'Your password has been changed',
        newLinkSent: 'A new activation link has been sent to your address. Also please check the Spam folder in your mailbox.',
        newLinkFailed: 'Failed to send new activation link. If the problem persist please contact us.',
        newLinkButton: 'Click here to get a new link',
        changePassword: 'Change password',
        passwordMismatch: 'Password don\'t match'
    },
    rocket: {
        demoBanner: 'Demo rocket, read only: rocket design will be available soon.',
        emptyTitle: 'Design your rocket',
        emptyText: 'Start from a rocket or a motor: the flight simulation uses the thrust curve and propellant mass of the motor.',
        emptyRocket: 'A rocket',
        emptyMotor: 'A motor',
        createRocket: 'Create a rocket',
        openRocket: 'Open a rocket',
        newRocket: 'New rocket',
        saveAs: 'Save as',
        untitled: 'New rocket',
        unsaved: 'not saved',
        saved: 'Rocket saved',
        saveFailed: 'Saving failed, please try again',
        editMotor: 'Edit the motor',
        goToMotorDesign: 'Design a motor',
        noMotorName: 'Motor without name',
        motorMissing: 'No thrust curve: choose one of your saved motors, use the motor of your last computation or design a motor.',
        useLastMotor: 'Use the last computed motor ({name})',
        chooseMotor: 'Choose a saved motor',
        motorList: {
            title: 'My motors',
            empty: 'No saved motor: save a motor in Motor design first.',
            select: 'Use this motor',
            computeFailed: 'Computation of the motor {name} failed'
        },
        thrustCurve: {
            choose: 'Commercial motor',
            title: 'Commercial motors (thrustcurve.org)',
            name: 'Name',
            nameHint: 'Exact name: H128 or H128W',
            impulseClass: 'Class',
            manufacturer: 'Manufacturer',
            size: 'Size',
            search: 'Search',
            availableOnly: 'Motors on sale only',
            start: 'Choose a class, a diameter or a manufacturer, then search',
            empty: 'No motor found',
            truncated: '{value} first motors out of {max}: refine the search',
            unavailable: 'thrustcurve.org cannot be reached, please try again later',
            downloadFailed: 'The thrust curve of {name} could not be downloaded',
            attribution: 'Commercial motor data (the database used by OpenRocket) provided by'
        },
        eng: {
            import: 'Import a .eng file',
            chooseTitle: 'Motors of the file',
            imported: 'Motor {name} imported',
            invalid: '{name} is not a valid .eng file: {detail}'
        },
        motorMenu: {
            change: 'Change motor',
            choose: 'Choose a motor',
            saved: 'My saved motors',
            savedHint: 'Designed in Motor design',
            catalog: 'Commercial motor',
            catalogHint: 'thrustcurve.org catalog: Aerotech, Cesaroni, Klima…',
            eng: 'Import a .eng file',
            engHint: 'RASP format, exported by OpenRocket or thrustcurve.org',
            last: 'Last computed motor',
            design: 'Design a motor',
            designHint: 'Opens Motor design'
        },
        views: {
            design: 'Design',
            comparison: 'Comparison'
        },
        comparison: {
            title: 'Compare simulations',
            add: 'Pin to compare',
            addHint: 'Pin this simulation to compare it with the next ones',
            full: '{max} simulations at most: remove one to add another',
            current: 'Current simulation',
            remove: 'Remove from the comparison',
            clear: 'Clear',
            hint: 'Best values in green. Click a name to rename it.',
            noResult: 'No simulation to pin: choose a motor',
            added: 'Simulation pinned ({count}/{max})',
            show: 'Compare',
            emptyTitle: 'Compare up to {max} simulations',
            step1: '<b>Pin</b> the current simulation',
            step2: '<b>Change</b> the rocket: motor, fins, parachute…',
            step3: '<b>Compare</b> apogees, velocities and trajectories here',
            pinCurrent: 'Pin the current simulation',
            backToDesign: 'Back to design'
        },
        propellantMass: 'Propellant',
        addMass: 'Add a mass',
        removeMass: 'Remove the mass',
        stability: 'Stability',
        flight: 'Flight',
        disclaimer: 'Vertical flight without wind, stability with the Barrowman equations. Results are estimates: check your rocket with a dedicated tool before flying.',
        tabs: {
            structure: 'Structure',
            motor: 'Motor',
            flight: 'Flight'
        },
        sections: {
            noseCone: 'Nose cone',
            bodyTube: 'Body tube',
            fins: 'Fins',
            masses: 'Other masses',
            motor: 'Motor',
            motorMount: 'Motor dimensions',
            launch: 'Launch',
            recovery: 'Recovery'
        },
        legend: {
            cg: 'Center of gravity',
            cp: 'Center of pressure',
            motor: 'Motor',
            masses: 'Other masses',
            hint: 'Click a part to edit it',
            liftoff: 'Liftoff',
            burnout: 'Burnout'
        },
        mass: {
            eyebrow: 'Structure',
            title: 'Masses',
            noseCone: 'Nose cone',
            bodyTube: 'Body tube',
            fins: 'Fins',
            masses: 'Other masses',
            motorDry: 'Motor (dry)',
            propellant: 'Propellant',
            withoutMotor: 'Without motor'
        },
        motor: {
            totalImpulse: 'Total impulse',
            averageThrust: 'Average thrust',
            burnTime: 'Burn time'
        },
        shapes: {
            OGIVE: 'Tangent ogive',
            CONICAL: 'Conical',
            PARABOLIC: 'Parabolic'
        },
        finCrossSections: {
            SQUARE: 'Square',
            ROUNDED: 'Rounded',
            AIRFOIL: 'Airfoil'
        },
        fields: {
            shape: 'Shape',
            length: 'Length',
            diameter: 'Diameter',
            massInGram: 'Mass',
            count: 'Number of fins',
            rootChord: 'Root chord',
            tipChord: 'Tip chord',
            span: 'Span',
            sweepLength: 'Sweep length',
            distanceFromAftEnd: 'Distance from aft end',
            thickness: 'Thickness',
            crossSection: 'Cross section',
            dryMassInGram: 'Dry mass',
            railLengthInMeter: 'Rail length',
            launchAltitudeInMeter: 'Site altitude',
            dragCoefficient: 'Drag coefficient',
            parachuteDiameter: 'Parachute diameter',
            parachuteDragCoefficient: 'Parachute Cd',
            ejectionDelayInSecond: 'Ejection delay',
            deploymentEvent: 'Parachute deployment',
            name: 'Name',
            position: 'Position'
        },
        deployment: {
            BURNOUT: 'Motor delay',
            APOGEE: 'Electronic (after apogee)'
        },
        hints: {
            sweepLength: 'Between root and tip leading edges',
            finsMass: 'All the fins',
            finThickness: 'Empty: fin drag at high speed not computed',
            dryMass: 'Casing, nozzle, closures',
            dragCoefficient: 'Usually 0.4 to 0.6',
            parachuteDiameter: 'Empty: no parachute',
            ejectionDelay: 'After burnout, empty: at apogee',
            ejectionDelayApogee: 'After apogee, empty: at apogee',
            position: 'Position of the center of each mass, from the nose tip.'
        },
        results: {
            stabilityMargin: 'Stability margin',
            burnoutStabilityMargin: 'Margin at burnout',
            cp: 'Center of pressure (from the tip)',
            liftoffCg: 'Center of gravity at liftoff',
            burnoutCg: 'Center of gravity at burnout',
            liftoffMass: 'Liftoff mass',
            burnoutMass: 'Burnout mass',
            apogee: 'Apogee',
            maxVelocity: 'Max velocity',
            railExitVelocity: 'Rail exit velocity',
            groundHitVelocity: 'Landing velocity',
            maxAcceleration: 'Max acceleration',
            burnoutAltitude: 'Burnout altitude',
            optimalEjectionDelay: 'Optimal ejection delay',
            deploymentAltitude: 'Deployment altitude',
            flightTime: 'Flight time'
        },
        status: {
            UNSTABLE: 'Unstable',
            STABLE: 'Stable',
            OVERSTABLE: 'Overstable'
        },
        warnings: {
            UNSTABLE: 'The rocket is unstable: the stability margin should be at least 1 caliber. Use bigger fins or add mass in the nose.',
            OVERSTABLE: 'The rocket is overstable (margin above 3 calibers): it will weathercock into the wind.',
            NO_LIFTOFF: 'The thrust of the motor is too low to lift off the rocket.',
            LOW_RAIL_EXIT_VELOCITY: 'The rail exit velocity is below 15 m/s: use a longer rail or a more powerful motor.',
            NO_PARACHUTE: 'No parachute: the rocket falls freely.',
            DEPLOYMENT_AFTER_LANDING: 'The ejection delay is too long: the rocket lands before the parachute deployment.',
            HIGH_DEPLOYMENT_VELOCITY: 'The parachute is deployed above 20 m/s: adjust the ejection delay to the optimal one.',
            HIGH_LANDING_VELOCITY: 'The landing velocity is above 7 m/s: use a bigger parachute.',
            TRANSONIC: 'The rocket goes faster than Mach 0.8: the drag rise near Mach 1 is estimated, results are less accurate.',
            SUPERSONIC: 'The rocket goes faster than Mach 1: the computed stability is only valid in subsonic flight and the fins must withstand flutter. Check your rocket with a dedicated tool.'
        },
        list: {
            title: 'My rockets',
            empty: 'No saved rocket',
            open: 'Open',
            loadFailed: 'Failed to retrieve the rocket list',
            deleteFailed: 'Delete action failed'
        },
        chart: {
            time: 'Time (s)',
            altitude: 'Altitude',
            velocity: 'Velocity'
        }
    },
    validation: {
        required: 'Field is required',
        notNumber: 'Value is not a number',
        notInteger: 'Value is not a integer',
        greaterThan: 'Value must be > {min}',
        greaterOrEqual: 'Value must be >= {min}',
        range: 'Value must be in range [{min};{max}]',
        maxSize: 'Max size {max} char.',
        emailRequired: 'E-mail is required',
        emailInvalid: 'E-mail must be valid',
        passwordLength: 'Password should have between 8 and 30 characters',
        passwordNumber: 'At least one number',
        passwordLowercase: 'At least one lowercase letter',
        passwordUppercase: 'At least one uppercase letter',
        passwordSpecial: 'At least one special character',
        passwordWhitespace: 'No whitespace'
    }
}
