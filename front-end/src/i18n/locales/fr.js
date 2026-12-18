export default {
    common: {
        close: 'Fermer',
        save: 'Enregistrer',
        cancel: 'Annuler',
        reset: 'Réinitialiser',
        delete: 'Supprimer',
        edit: 'Modifier',
        yes: 'Oui',
        no: 'Non',
        help: 'Aide',
        export: 'Exporter',
        actions: 'Actions',
        name: 'Nom',
        description: 'Description',
        signIn: 'Se connecter',
        signUp: 'S\'inscrire',
        signOut: 'Se déconnecter',
        contact: 'Contact',
        areYouSure: 'Êtes-vous sûr ?',
        newBadge: 'nouveau',
        comingSoon: 'Bientôt disponible',
        deleteTitle: 'Supprimer « {name} »'
    },
    language: {
        label: 'Langue'
    },
    nav: {
        home: 'Accueil',
        homeAria: 'Accueil Meteor',
        motorDesign: 'Conception moteur',
        demo: 'Démo',
        learn: 'Apprendre la fuséologie',
        subtitle: 'Conception de moteurs-fusées à propergol solide',
        rocketDesign: 'Conception fusée'
    },
    footer: {
        tagline: 'Meteor · conception gratuite de moteurs-fusées à propergol solide, propulsé par {jsrm}',
        openSource: 'Open source'
    },
    session: {
        expiredTitle: 'Session expirée',
        expiredText: 'Pour continuer à utiliser METEOR, veuillez vous connecter.'
    },
    userDataExport: {
        action: 'Exporter mes données',
        hint: 'Télécharger mes propergols, moteurs et fusées dans un fichier JSON',
        error: 'L\'export a échoué. Réessayez, ou écrivez-nous à meteor{\'@\'}open-sky.fr.',
        skipped: '{value} élément(s) n\'ont pas pu être exportés : écrivez-nous à meteor{\'@\'}open-sky.fr pour les récupérer.'
    },
    migration: {
        title: 'METEOR déménage',
        text: 'La nouvelle version de METEOR est disponible sur {link}. Elle fonctionne sans compte : vos propergols, moteurs et fusées sont enregistrés dans votre navigateur.',
        loggedHint: 'Pour retrouver vos données, exportez-les ici, puis importez le fichier sur la page Sauvegarde de la nouvelle version.',
        anonymousHint: 'Vous avez un compte ? Connectez-vous pour exporter vos données et les importer dans la nouvelle version.',
        open: 'Aller sur la nouvelle version',
        importIntoNewVersion: 'Importer dans la nouvelle version',
        procedureTitle: 'Comment migrer vos données',
        step1: 'Exportez vos données : un fichier JSON avec vos propergols, moteurs et fusées est téléchargé.',
        step2: 'Ouvrez la page Sauvegarde de la nouvelle version : {link}',
        step3: 'Importez-y le fichier téléchargé : vos données sont enregistrées dans votre navigateur.',
        dontShowAgain: 'Ne plus afficher',
        close: 'Fermer'
    },
    home: {
        chip: 'Gratuit · Open source · Basé sur JSRM',
        title: 'Concevez votre {highlight}',
        titleHighlight: 'moteur-fusée à propergol solide',
        subtitle: 'Meteor est une application moderne et gratuite qui vous aide à concevoir votre moteur : choisissez un propergol et un bloc, obtenez la poussée, la pression et la tuyère optimale en quelques secondes.',
        tryIt: 'Essayer !',
        viewDemo: 'Voir la démo',
        signup: 'Pas encore de compte ? {link} pour enregistrer vos moteurs et vos propergols.',
        signupLink: 'Inscrivez-vous sur METEOR',
        grainCaption: 'Bloc finocyl · simulation de combustion',
        stats: {
            grains: 'configurations de bloc',
            any: 'Tout',
            anyLabel: 'propergol solide',
            free: 'gratuit, sans publicité'
        },
        revival: {
            eyebrow: 'Bonne nouvelle',
            title: 'Sauvé par l\'IA : Meteor continue de voler !',
            text: 'Meteor devait s\'arrêter fin 2026. Grâce à l\'IA, le projet a été sauvé : sa maintenance et son développement sont désormais réalisés avec l\'aide de l\'IA, Meteor continuera donc à vous aider à concevoir vos moteurs.',
            access: 'Les <b>modalités d\'accès</b> à l\'application vont évoluer. Plus de détails seront publiés ici prochainement.'
        },
        why: 'Pourquoi l\'utiliser ?',
        whyTitle: 'Tout ce qu\'il faut pour concevoir votre moteur',
        features: {
            free: { title: 'Gratuit', text: 'C\'est gratuit, pourquoi choisir une solution payante ?' },
            reliable: { title: 'Résultats fiables', text: 'Meteor utilise le même modèle de calcul que le célèbre <a href="https://www.nakka-rocketry.net/softw.html#SRM" target="_blank">fichier Excel SRM</a>' },
            propellant: { title: 'Tout propergol', text: 'Compatible avec tout propergol solide' },
            grains: { title: 'Plusieurs configurations de bloc', text: 'C slot, end burner, finocyl, cylindre creux, moon burner, rod and tube, étoile' },
            easy: { title: 'Facile à utiliser', text: 'Remplissez le formulaire, lancez le calcul, lisez la courbe de poussée.' },
            save: { title: 'Enregistrez votre travail', text: 'Conservez vos moteurs et vos propergols personnalisés dans votre compte.' },
            nozzle: { title: 'Tuyère optimale', text: 'Par défaut, Meteor calcule le meilleur rapport de détente de la tuyère' },
            advanced: { title: 'Configuration avancée', text: 'Ajustez le modèle de calcul grâce à une configuration avancée' },
            dimensioning: { title: 'Dimensionnement de la tuyère', text: 'Obtenez les longueurs du convergent et du divergent de votre tuyère.' }
        },
        rocket: {
            eyebrow: 'Nouveau module',
            title: 'Conception fusée',
            text: 'Construisez la fusée autour de votre moteur : ogive, tube, ailerons et masses. Meteor vérifie sa stabilité et simule son vol avec la courbe de poussée du moteur que vous avez conçu.',
            points: {
                stability: 'Stabilité : centre de poussée (Barrowman), centre de gravité et marge statique au décollage et en fin de combustion',
                flight: 'Simulation du vol : apogée, vitesse max, vitesse en sortie de rampe, ouverture du parachute et vitesse à l\'atterrissage',
                motor: 'Utilise la courbe de poussée et la masse de propergol de votre moteur Meteor',
                qualified: 'Résultats comparés à OpenRocket : apogée à moins de 1 %'
            },
            viewDemo: 'Voir la démo',
            caption: 'Horizon · moteur Meteor V3 F54'
        },
        roadmap: 'Feuille de route',
        nextFeatures: 'Prochaines fonctionnalités',
        roadmapItems: {
            erosive: 'Aide à la conception pour la combustion érosive',
            compare: 'Comparaison de plusieurs configurations de moteur sur un même graphique',
            optimization: 'Optimisation automatique de la configuration (ex : trouver le meilleur diamètre de canal)'
        },
        requestFeature: 'Proposer une fonctionnalité',
        about: {
            eyebrow: 'À propos de JSRM',
            title: 'Java Solid Rocket Motor',
            library: 'Meteor utilise la <a href="https://github.com/jbgust/jsrm" target="_blank">bibliothèque JSRM</a> comme modèle de calcul.',
            anyPropellant: 'Elle fonctionne avec tout propergol solide',
            manyGrains: 'Elle gère de nombreuses configurations de bloc',
            nakka: 'JSRM est l\'implémentation Java du fichier Excel SRM créé par <a href="https://www.nakka-rocketry.net/author.html" target="_blank">Richard Nakka</a>.'
        }
    },
    news: {
        releaseNotes: 'Notes de version',
        whatsNew: 'Quoi de neuf !'
    },
    learn: {
        eyebrow: 'Ressources',
        title: 'Apprendre la fuséologie',
        subtitle: 'Vidéos, articles et expériences de la communauté de fuséologie amateur.',
        explore: 'Découvrir',
        youtube: 'Youtube',
        rocketeerTitle: 'The Rocketeer',
        rocketeerText: '🚀 Bienvenue sur The Rocketeer ! 🚀<br/>Je suis Chuck, un amateur passionné, certifié Tripoli niveau 2, qui adore concevoir, construire et lancer des fusées. Sur cette chaîne, vous trouverez des projets de fusées à faire soi-même, dont des modèles originaux comme ma dernière création, l\'Avenger, des tutoriels, des expériences et des vidéos de lancement spectaculaires.',
        nakkaTitle: 'Richard Nakka\'s Experimental Rocketry',
        nakkaText: 'Ce site est consacré à la passionnante activité de la fuséologie expérimentale amateur !<br/>Mon objectif avec ce site est de partager expériences, idées et détails techniques de la fuséologie expérimentale amateur avec tous ceux qui, partout dans le monde, partagent cet intérêt. Je rêve aussi d\'inspirer une future génération d\'ingénieurs et de scientifiques qui nous emmèneront un jour sur Mars et au-delà...',
        openSkyTitle: 'Astromodélisme — Open-Sky',
        openSkyText: 'Fusées, moteurs et électronique de vol faits maison (2016 – 2024).<br/>Deux programmes de fusées (Zephyr, Horizon), trois générations de moteurs à propergol solide (ChoKno, METEOR, HPRM) testés au banc de poussée, une électronique de vol conçue maison, des plans FreeCAD, des simulations OpenRocket et un carnet de 40 vols enregistrés.'
    },
    tool: {
        newMotor: 'Nouveau moteur',
        duplicate: 'Dupliquer le moteur',
        openMotor: 'Ouvrir un moteur',
        metric: 'MÉTRIQUE',
        imperial: 'IMPÉRIAL',
        documentation: 'Documentation',
        defaultUnitInfo: 'Par défaut, vous êtes en unités métriques. Vous pouvez changer ci-dessus.',
        unitChangeInfo: 'Changer d\'unité <b>ne convertit pas les valeurs</b> du formulaire. Vérifiez vos valeurs, y compris dans les <b>paramètres avancés</b> et votre <b>propergol personnalisé</b>.',
        demoBanner: 'Moteur de démo, en lecture seule',
        tryIt: 'Essayer !',
        results: 'Résultats',
        motorPerformance: 'Performances du moteur',
        hidePerformance: 'Masquer les performances',
        showPerformance: 'Afficher les performances',
        restoreLast: 'Restaurer la configuration précédente',
        compareMotors: 'Comparer les moteurs',
        compareTooltip: 'Comparer avec le moteur précédent',
        removeReference: 'Retirer la référence',
        useAsReference: 'Utiliser comme référence',
        referenceTooltip: 'Utiliser ce moteur comme référence pour toutes les comparaisons, au lieu du moteur du calcul précédent.',
        simulation: 'Simulation',
        thrustCurve: 'Courbe de poussée',
        propellantDeleted: 'Vous avez supprimé le propergol de ce moteur, veuillez en choisir un nouveau',
        motorNotFound: 'Ce moteur n\'existe plus',
        motorInvalid: 'Votre moteur « {name} » est invalide',
        motorSaved: 'Moteur enregistré',
        saveFailed: 'L\'enregistrement a échoué pour une raison inconnue ! Veuillez contacter le support.',
        duplicateName: 'Deux moteurs ne peuvent pas avoir le même nom, veuillez le changer avant d\'enregistrer le nouveau moteur'
    },
    motor: {
        section: 'Moteur',
        sectionPropellant: 'Propergol & chambre',
        name: 'Nom du moteur',
        propellant: 'Propergol :',
        managePropellant: 'Gérer les propergols',
        chamberDiameter: 'Diamètre de la chambre de combustion',
        chamberLength: 'Longueur de la chambre de combustion',
        chamberLengthHint: 'Du fond avant au col',
        throatDiameter: 'Diamètre du col',
        nameExists: 'Un moteur porte déjà ce nom, veuillez le changer.'
    },
    propellantNames: {
        KNSB_FINE: 'Sorbitol (KNSB - oxydant finement broyé)',
        KNSB_COARSE: 'Sorbitol (KNSB - oxydant légèrement broyé)',
        KNSU: 'Saccharose (KNSU)',
        KNDX: 'Dextrose (KNDX)',
        KNER_COARSE: 'Érythritol (KNER - oxydant légèrement broyé)',
        KNMN_COARSE: 'Mannitol (KNMN - oxydant légèrement broyé)',
        KNXY: 'Xylitol (KNXY)',
        KNFR: 'Fructose (KNFR)',
        KNPSB: 'Nitrate+perchlorate de potas. (KNPSB)'
    },
    grain: {
        section: 'Bloc',
        configuration: 'Configuration du bloc',
        howTo: 'Comment configurer le bloc ?',
        types: {
            C_SLOT: 'C slot',
            END_BURNER: 'End burner (combustion frontale)',
            FINOCYL: 'Finocyl',
            HOLLOW: 'Cylindre creux',
            MOON_BURNER: 'Moon burner (canal excentré)',
            ROD_TUBE: 'Rod and tube (tige et tube)',
            STAR: 'Étoile'
        },
        surfaces: {
            exposed: 'Exposée',
            inhibited: 'Inhibée'
        },
        coreDiameter: 'Diamètre du canal',
        outerDiameter: 'Diamètre extérieur du bloc',
        segmentLength: 'Longueur d\'un segment',
        numberOfSegments: 'Nombre de segments',
        coreSurface: 'Surface du canal',
        outerSurface: 'Surface extérieure',
        endsSurface: 'Surfaces des extrémités',
        core: 'Diamètre du canal',
        finWidth: 'Largeur des ailettes',
        finDiameter: 'Diamètre des ailettes',
        finCount: 'Nombre d\'ailettes',
        innerDiameter: 'Diamètre intérieur',
        starDiameter: 'Diamètre de l\'étoile',
        branches: 'Nombre de branches',
        holeDiameter: 'Diamètre du trou',
        holeDepth: 'Profondeur du trou',
        coreOffset: 'Décalage du canal',
        slotWidth: 'Largeur de la fente',
        slotDepth: 'Profondeur de la fente',
        slotOffset: 'Décalage de la fente',
        rodDiameter: 'Diamètre de la tige',
        tubeOuterDiameter: 'Diamètre extérieur du tube',
        tubeInnerDiameter: 'Diamètre intérieur du tube'
    },
    preview: {
        crossSection: 'Coupe transversale',
        crossSectionAria: 'Coupe transversale : {grain}',
        sideCut: 'Coupe longitudinale (côté tuyère →)',
        sideAria: 'Coupe longitudinale du bloc end burner',
        play: 'Lancer l\'animation de combustion',
        pause: 'Mettre en pause l\'animation de combustion',
        webBurnt: 'Épaisseur brûlée : {burnt} / {web} {unit} ({percent} %)',
        noExposedSurface: 'Aucune surface exposée dans la coupe : rien à animer.',
        fillDimensions: 'Renseignez les dimensions du bloc pour voir sa forme.',
        chamberLine: 'Pointillés : chambre de combustion',
        warnings: {
            coreTooLarge: 'Le diamètre du canal doit être inférieur au diamètre extérieur',
            finTooLarge: 'Le diamètre des ailettes doit être inférieur au diamètre extérieur',
            starTooLarge: 'Le diamètre de l\'étoile doit être inférieur au diamètre extérieur',
            holeTooLarge: 'Le diamètre du trou doit être inférieur au diamètre extérieur',
            holeTooDeep: 'Le trou est plus profond que le segment',
            coreOffsetTooLarge: 'Le canal (diamètre + décalage) dépasse le diamètre extérieur',
            slotTooDeep: 'La fente est plus profonde que le diamètre extérieur',
            tubeInnerTooLarge: 'Le diamètre intérieur du tube doit être inférieur à son diamètre extérieur',
            rodTooLarge: 'Le diamètre de la tige doit être inférieur au diamètre intérieur du tube',
            grainTooLarge: 'Le bloc est plus grand que la chambre de combustion'
        }
    },
    run: {
        advanced: 'Configuration avancée',
        submit: 'Calculer',
        failed: 'Le calcul a échoué',
        readDocumentation: 'Lire la documentation',
        inProgress: 'Calcul en cours ...',
        unknownError: 'Le calcul a échoué pour une raison inconnue',
        serverBusyTitle: 'Serveur occupé',
        serverBusy: 'METEOR est très sollicité : beaucoup de moteurs sont en cours de calcul.',
        serverBusyDetail: 'Les grains étoile, finocyl, C-slot, moon burner et end burner sont calculés les uns après les autres pour protéger le serveur, et la file d\'attente est pleine. Votre moteur n\'est pas en cause : réessayez dans quelques instants.',
        dimensionsError: 'La « longueur de la chambre de combustion » doit être >= « longueur d\'un segment » multipliée par le « nombre de segments ». Sinon votre bloc ne rentrera pas dans votre moteur. Augmentez la longueur de la chambre et/ou diminuez la longueur ou le nombre de segments.'
    },
    advanced: {
        title: 'Paramètres avancés',
        densityRatio: 'Rapport de densité du propergol :',
        nozzleErosion: 'Érosion de la tuyère :',
        combustionEfficiency: 'Rendement de combustion :',
        ambientPressure: 'Pression ambiante :',
        erosiveThreshold: 'Seuil du rapport de surface pour la combustion érosive :',
        erosiveVelocity: 'Coefficient de vitesse de la combustion érosive :',
        nozzleEfficiency: 'Rendement de la tuyère :',
        optimalNozzle: 'Tuyère optimale',
        expansionRatio: 'Rapport de détente de la tuyère :',
        discard: 'Abandonner'
    },
    performance: {
        class: 'Classe',
        thrustTime: 'Durée de poussée',
        maxThrust: 'Poussée max',
        totalImpulse: 'Impulsion totale',
        specificImpulse: 'Impulsion spécifique',
        maxPressure: 'Pression max',
        averagePressure: 'Pression moyenne',
        exitSpeed: 'Vitesse en sortie de tuyère',
        grainMass: 'Masse initiale du bloc',
        before: 'Avant : {value}',
        portThroat: 'Votre rapport canal/col est de {ratio}, cela peut poser problème',
        portThroatTip: 'Agrandir le canal est un bon moyen de résoudre ce problème. Sauf pour les moteurs au rapport L/D extrême, aucune partie du canal ne devrait être plus petite que le diamètre du col.',
        lowKn: 'KN faible.',
        lowKnTip: 'Le KN est le rapport entre la surface de combustion et la surface du col. Avec un KN faible, le résultat est approximatif et le moteur peut avoir une combustion instable (chuffing). Pour l\'augmenter, utilisez un canal plus large et/ou réduisez le diamètre du col.',
        optimalNozzle: 'Tuyère optimale avec un rapport de détente de {ratio}'
    },
    nozzle: {
        button: 'Conception de la tuyère',
        title: 'Outil de conception de tuyère',
        formInvalid: 'Le formulaire doit être valide pour fermer la fenêtre',
        convergenceAngle: 'Angle du convergent',
        divergenceAngle: 'Angle du divergent',
        convergenceLength: 'Longueur du convergent :',
        divergenceLength: 'Longueur du divergent :',
        exitDiameter: 'Diamètre de sortie :',
        legend: 'Légende',
        close: 'fermer'
    },
    rasp: {
        title: 'Export RASP',
        motorDiameter: 'Diamètre du moteur :',
        motorLength: 'Longueur du moteur :',
        motorWeight: 'Masse du moteur :',
        delay: 'Retard :',
        delayHint: 'Liste des retards disponibles, séparés par des tirets. Si le moteur a une charge d\'éjection sans retard, utilisez « 0 », et s\'il n\'a pas de charge d\'éjection, utilisez « P » (bouché).',
        invalidFormat: 'Format invalide. {hint}',
        exportFailed: 'L\'export a échoué pour une raison inconnue'
    },
    motors: {
        title: 'Moteurs-fusées',
        run: 'Lancer le calcul',
        loadFailed: 'Impossible de récupérer la liste des moteurs',
        deleteFailed: 'La suppression a échoué'
    },
    propellants: {
        title: 'Propergols',
        newPropellant: 'Nouveau propergol',
        deleteText: 'Si des moteurs utilisent ce propergol, vous devrez en choisir un autre pour les utiliser. Voulez-vous vraiment le supprimer ?',
        loadFailed: 'Impossible de récupérer la liste des propergols',
        deleteFailed: 'La suppression a échoué'
    },
    propellantEditor: {
        title: 'Propergol personnalisé',
        unit: 'Unité',
        metric: 'Métrique',
        imperial: 'Impérial',
        name: 'Nom du propergol',
        specificHeatRatio: 'Rapport des chaleurs spécifiques',
        density: 'Densité',
        molarMass: 'Masse molaire',
        molarMassHint: 'Essayez 45 si vous ne connaissez pas cette valeur',
        useComplexBurnRate: 'Utiliser des coefficients de combustion et exposants de pression par plage',
        burnRateCoefficient: 'Coefficient de vitesse de combustion',
        pressureExponent: 'Exposant de pression',
        burnRateHint: 'La valeur diffère entre SI et impérial',
        setChamberTemperature: 'Saisir la température de chambre',
        cstar: 'C*',
        chamberTemperature: 'Température de chambre',
        useK2ph: 'Utiliser le rapport des chaleurs spécifiques en écoulement diphasique',
        k2phHint: 'Rapport des chaleurs spécifiques en écoulement diphasique',
        nameExists: 'Un propergol porte déjà ce nom, veuillez le changer.',
        defaultName: 'Mon propergol',
        saveFailed: 'L\'enregistrement a échoué pour une raison inconnue. Veuillez contacter le support.',
        duplicateName: 'Deux propergols ne peuvent pas avoir le même nom, veuillez le changer avant d\'enregistrer',
        formInvalid: 'le formulaire n\'est pas valide'
    },
    burnData: {
        title: 'Données de combustion',
        fromPressure: 'De la pression (incluse) :',
        toPressure: 'À la pression (exclue) :',
        burnRateCoefficient: 'Coefficient de vitesse de combustion :',
        pressureExponent: 'Exposant de pression :',
        toGreaterThanFrom: 'La pression de fin doit être supérieure à la pression de début',
        infoNoOverlap: 'Les plages de pression ne doivent pas se chevaucher.',
        infoNotCovered: 'Si la chambre de combustion atteint une pression non couverte par vos données, le calcul échouera.',
        infoBounds: 'Indiquez des bornes de pression qui englobent toute la plage de pression atteinte par votre moteur.',
        invalid: 'Vos données de combustion ne doivent pas être vides ni contenir de valeurs incorrectes.',
        noData: 'Aucune donnée de combustion',
        add: 'ajouter',
        range: '{from} à {to} {unit}',
        pressure: 'Pression',
        coefficient: 'Coeff. de combustion',
        exponent: 'Exp. de pression'
    },
    chart: {
        burnTime: 'Temps de combustion (s)',
        kn: 'KN',
        pressure: 'Pression de chambre',
        massFlowRate: 'Débit massique',
        grainMass: 'Masse du bloc',
        thrust: 'Poussée',
        previous: '{name} (précédent)',
        loading: 'Chargement du résultat...',
        exportChart: 'Exporter le graphique'
    },
    help: {
        eyebrow: 'Documentation',
        close: 'Fermer',
        title: 'Manuel de Meteor',
        contents: 'Sommaire',
        sections: {
            start: 'Prise en main',
            propellant: 'Propergols',
            grains: 'Configurations de bloc',
            results: 'Résultats',
            nozzle: 'Tuyère',
            advanced: 'Configuration avancée',
            save: 'Enregistrer, ouvrir et unités',
            rasp: 'Export RASP et OpenRocket'
        },
        start: {
            intro: 'Meteor calcule les performances d\'un moteur-fusée à propergol solide à partir de son propergol, de son bloc et du col de sa tuyère, avec le modèle du fichier Excel SRM de Richard Nakka (bibliothèque JSRM).',
            steps: {
                propellant: 'Choisissez un <b>propergol</b> : un propergol fourni ou votre propre propergol personnalisé.',
                chamber: 'Saisissez le diamètre et la longueur de la <b>chambre de combustion</b> (du fond jusqu\'au col) et le <b>diamètre du col</b> de la tuyère.',
                grain: 'Choisissez la <b>configuration du bloc</b> et ses dimensions : l\'aperçu dessine le bloc pendant la saisie.',
                compute: 'Cliquez sur <b>Calculer</b> pour calculer le moteur.',
                results: 'Lisez les <b>résultats</b> : classe du moteur, courbe de poussée, pression, alertes et dimensions de la tuyère.',
                save: '<b>Enregistrez</b> votre moteur dans votre compte, comparez-le au précédent ou exportez-le au format RASP.'
            },
            rocket: 'Une fois votre moteur calculé, l\'écran Conception fusée utilise sa courbe de poussée et sa masse de propergol pour vérifier la stabilité de votre fusée et simuler son vol.'
        },
        propellant: {
            builtIn: 'Propergols fournis, avec les données de vitesse de combustion de Richard Nakka :',
            customTitle: 'Propergols personnalisés',
            custom: 'Avec Gérer les propergols, créez votre propre propergol : masse volumique, rapport des chaleurs spécifiques, masse molaire (essayez 45 si vous ne la connaissez pas), température de chambre ou C*, coefficient de vitesse de combustion et exposant de pression. Ils sont enregistrés dans votre compte.',
            burnRate: 'Quand la loi de vitesse de combustion change avec la pression, utilisez la vitesse de combustion complexe : un coefficient et un exposant de pression par intervalle de pression. Les intervalles ne doivent pas se chevaucher et doivent couvrir toutes les pressions atteintes dans la chambre, sinon le calcul échoue. Le coefficient de vitesse de combustion n\'est pas le même en unités SI et impériales.'
        },
        grains: {
            intro: 'Le bloc est composé d\'un ou plusieurs segments de même forme, placés dans la chambre de combustion. Leur longueur totale ne doit pas dépasser la longueur de la chambre.',
            motorAlt: 'Moteur : chambre de combustion, segments du bloc et tuyère',
            preview: 'L\'aperçu dessine la section du bloc pendant que vous remplissez le formulaire, et son animation montre comment le bloc brûle.',
            surfacesTitle: 'Surfaces de combustion',
            surfaces: 'Une surface « Exposée » brûle. Une surface « Inhibée » (recouverte d\'un inhibiteur ou collée à la chambre) ne brûle pas.',
            outerSurface: 'Surface extérieure',
            endSurface: 'Surfaces des extrémités',
            coreSurface: 'Surface du canal'
        },
        grainTexts: {
            hollow: 'Cylindre percé d\'un canal central (bloc BATES quand les extrémités sont exposées) : le bloc le plus simple à couler, avec une poussée assez neutre.',
            finocyl: 'Canal entouré d\'ailettes (fentes) : les ailettes augmentent la surface de combustion à l\'allumage et donnent une forte poussée initiale.',
            star: 'Canal en forme d\'étoile : diamètres extérieur et intérieur, diamètre de l\'étoile (pointes des branches) et nombre de branches. La surface de combustion reste presque constante.',
            moonburner: 'Cylindre creux dont le canal est décalé par rapport à l\'axe : une poussée longue et décroissante, souvent utilisée pour les moteurs de croisière.',
            rodTube: 'Un tube et une tige placée en son centre brûlent en même temps : la surface de combustion reste presque constante.',
            cSlot: 'Bloc avec une fente longitudinale, avec ou sans canal central : la fente augmente la surface de combustion initiale.',
            endburner: 'Le bloc brûle par son extrémité arrière, comme une cigarette : une faible poussée pendant longtemps. Un trou peut être percé dans l\'extrémité pour augmenter la poussée initiale.'
        },
        results: {
            intro: 'Après le calcul, Meteor affiche les performances du moteur :',
            items: {
                class: 'Lettre de la classe d\'impulsion totale suivie de la poussée moyenne en newtons, par exemple H190.',
                totalImpulse: 'Intégrale de la poussée pendant la durée de combustion.',
                specificImpulse: 'Impulsion totale divisée par le poids de propergol : le rendement du propergol et de la tuyère.',
                thrust: 'Poussée la plus élevée de la courbe.',
                pressure: 'Pression maximale dans la chambre : vérifiez que votre tube et vos bouchons la supportent avec une marge de sécurité.',
                exitSpeed: 'Vitesse des gaz en sortie de tuyère, en Mach.',
                grainMass: 'Masse de propergol à l\'allumage.'
            },
            charts: 'Le graphique montre la poussée, la pression de chambre, le KN, le débit massique et la masse du bloc en fonction du temps. Vous pouvez exporter le graphique.',
            compare: 'Chaque calcul est comparé au précédent : les anciennes valeurs sont affichées à côté des nouvelles et sur le graphique. Utilisez un moteur comme référence pour lui comparer tous les calculs suivants.',
            warningsTitle: 'Alertes',
            portThroatTitle: 'Rapport canal/col.'
        },
        nozzle: {
            optimal: 'Par défaut, Meteor calcule le rapport de détente optimal de la tuyère pour la pression ambiante, et le diamètre de sortie de la tuyère. Vous pouvez saisir votre propre rapport de détente dans la configuration avancée.',
            tool: 'L\'outil Conception de la tuyère donne les longueurs du convergent et du divergent à partir de leurs angles.'
        },
        advanced: {
            intro: 'La configuration avancée ajuste le modèle de calcul. Gardez les valeurs par défaut si vous ne les connaissez pas.',
            setting: 'Paramètre',
            defaultValue: 'Défaut',
            description: 'Description',
            items: {
                densityRatio: 'Rapport entre la masse volumique réelle de votre bloc et la masse volumique idéale du propergol (bulles d\'air, qualité de coulée).',
                combustionEfficiency: 'Part de l\'énergie théorique réellement libérée par la combustion.',
                nozzleEfficiency: 'Pertes de la tuyère : divergence, frottements, écoulement diphasique.',
                nozzleErosion: 'Augmentation du diamètre du col pendant la combustion.',
                ambientPressure: 'Pression autour de la sortie de tuyère : 0,101 MPa au niveau de la mer.',
                erosiveThreshold: 'Rapport des surfaces canal/col en dessous duquel la combustion érosive est calculée.',
                erosiveVelocity: 'Intensité de la combustion érosive, 0 pour l\'ignorer.',
                optimalNozzle: 'Calcule le rapport de détente optimal. Décochez pour saisir votre propre rapport de détente.'
            }
        },
        save: {
            account: 'Inscrivez-vous pour enregistrer vos moteurs et vos propergols personnalisés dans votre compte et les ouvrir depuis n\'importe quel ordinateur.',
            actions: 'La barre d\'outils crée un nouveau moteur, duplique, ouvre et enregistre le moteur en cours. Restaurer la configuration précédente ramène le moteur de votre calcul précédent.',
            units: 'Choisissez les unités MÉTRIQUE ou IMPÉRIAL au-dessus du formulaire. Changer d\'unité <b>ne convertit pas les valeurs</b> déjà saisies : vérifiez-les, y compris dans la configuration avancée et vos propergols personnalisés.'
        },
        rasp: {
            intro: 'L\'export RASP enregistre la courbe de poussée de votre moteur dans un fichier .eng, utilisé par d\'autres applications comme <a href="https://openrocket.info/" target="_blank">OpenRocket</a>, un simulateur de fusées gratuit.',
            fields: 'Saisissez le diamètre, la longueur et la masse totale du moteur (tube et propergol) et les retards disponibles : des tirets entre les retards, 0 pour une charge d\'éjection sans retard, P pour un moteur sans charge.',
            import: 'Dans OpenRocket, ajoutez le dossier de votre fichier .eng aux courbes de poussée personnalisées, dans les préférences : votre moteur apparaît alors dans la liste des moteurs.',
            format: 'Plus d\'informations sur le format RASP :'
        }
    },
    rocketHelp: {
        title: 'Manuel de la conception fusée',
        sections: {
            start: 'Prise en main',
            conventions: 'Conventions',
            structure: 'Structure',
            motor: 'Moteur',
            flight: 'Vol',
            results: 'Résultats',
            model: 'Modèle et limites'
        },
        start: {
            intro: 'La conception fusée construit une fusée mono-étage autour du moteur calculé dans Conception moteur, vérifie sa stabilité et simule son vol.',
            steps: {
                motor: 'Calculez un <b>moteur</b> dans Conception moteur, ou ouvrez une fusée enregistrée.',
                structure: 'Décrivez la <b>structure</b> : ogive, tube et ailerons, avec leur masse.',
                masses: 'Ajoutez les <b>autres masses</b> (parachute, électronique, charge utile) à leur position.',
                flight: 'Réglez le <b>vol</b> : rampe de lancement, coefficient de traînée, parachute et son déploiement.',
                results: 'Les <b>résultats</b> sont calculés automatiquement après chaque modification : stabilité, apogée, vitesses et alertes.',
                save: '<b>Enregistrez</b> la fusée dans votre compte pour la rouvrir plus tard.'
            }
        },
        conventions: {
            units: 'Les longueurs sont en millimètres et les masses en grammes, sauf la longueur de rampe et l\'altitude du site, en mètres.',
            positions: 'Les positions sont mesurées depuis la pointe de l\'ogive. Les masses sont placées à leur centre de gravité.',
            motor: 'L\'arrière du moteur affleure l\'arrière du tube.',
            diameter: 'Le diamètre extérieur du tube est le diamètre de référence de la fusée : la marge de stabilité est donnée en calibres de ce diamètre. Le diamètre du moteur peut lui être égal (fusée de diamètre minimal).'
        },
        structure: {
            noseCone: 'Ogive tangente, conique ou parabolique, avec sa longueur et sa masse. Son centre de gravité est calculé comme celui d\'une coque mince.',
            bodyTube: 'Longueur, diamètre extérieur et masse du tube. Son centre de gravité est au milieu du tube. Si votre fusée a plusieurs tubes, saisissez leur longueur totale avec une masse nulle, et ajoutez la masse de chaque tube comme autre masse à son propre centre de gravité.',
            fins: 'Ailerons trapézoïdaux, de 3 à 8. La masse est celle de l\'ensemble des ailerons.',
            noseSide: 'ogive',
            masses: 'Parachute, électronique, bagues, charge utile : saisissez chaque masse à la position de son centre de gravité. Elles sont dessinées sur la fusée et déplacent son centre de gravité.'
        },
        motor: {
            curve: 'La courbe de poussée et la masse de propergol viennent de Conception moteur : utilisez le moteur de votre dernier calcul ou modifiez le moteur enregistré de la fusée.',
            dimensions: 'Saisissez la longueur, le diamètre et la masse à vide du moteur (tube, tuyère, bouchons) : Conception moteur ne les calcule pas.'
        },
        flight: {
            railLengthInMeter: 'Longueur de la rampe ou de la tige de lancement : la fusée est guidée jusqu\'à ce qu\'elle la quitte.',
            launchAltitudeInMeter: 'Altitude du site de lancement, pour la masse volumique de l\'air (atmosphère standard ISA).',
            dragCoefficient: 'Coefficient de traînée de la fusée à basse vitesse (Mach 0,3). Généralement 0,4 à 0,6 : OpenRocket le donne pour votre fusée. Au-delà, sa variation avec le Mach est ajoutée automatiquement.',
            parachuteDiameter: 'Vide s\'il n\'y a pas de parachute.',
            parachuteDragCoefficient: 'Environ 0,8 pour un parachute rond.',
            ejectionDelayInSecond: 'Délai avant le déploiement du parachute. Vide : déploiement à l\'apogée.',
            burnout: 'retard pyrotechnique du moteur, le délai part de la fin de combustion.',
            apogee: 'altimètre, le délai part de l\'apogée.'
        },
        results: {
            stabilityMargin: 'Distance entre le centre de gravité et le centre de poussée, en calibres. Entre 1 et 3 calibres la fusée est stable, en dessous de 1 elle est instable, au-dessus de 3 elle est surstable et se met face au vent. La marge en fin de combustion est aussi donnée.',
            cp: 'Centre de poussée aérodynamique, calculé avec les équations de Barrowman (ogive et ailerons).',
            liftoffCg: 'Centre de gravité avec le moteur plein. Il avance pendant la combustion.',
            apogee: 'Altitude la plus haute au-dessus du site de lancement, et le temps pour l\'atteindre.',
            maxVelocity: 'Vitesse et nombre de Mach les plus élevés. Au-delà de Mach 0,8 la hausse de traînée est estimée : les résultats sont moins précis.',
            railExitVelocity: 'Vitesse en sortie de rampe : au moins 15 m/s pour un vol stable.',
            optimalEjectionDelay: 'Délai entre la fin de combustion et l\'apogée : le meilleur retard moteur. Le parachute doit s\'ouvrir sous 20 m/s.',
            groundHitVelocity: 'Vitesse de descente sous parachute : 7 m/s au maximum.',
            warnings: 'Les alertes expliquent quoi modifier quand une valeur sort de ces limites.'
        },
        model: {
            stability: 'Stabilité : équations de Barrowman pour l\'ogive et les ailerons (le tube ne crée pas de portance), à incidence nulle.',
            flight: 'Vol : simulation verticale à un degré de liberté, intégration Runge-Kutta 4, atmosphère standard ISA, masse de propergol consommée proportionnellement à l\'impulsion.',
            drag: 'Traînée : le coefficient de traînée saisi jusqu\'à Mach 0,3, puis sa variation avec le Mach calculée comme dans OpenRocket : traînée d\'onde de l\'ogive, traînée de culot, traînée de pression des ailerons (épaisseur et profil) et baisse du frottement.',
            limits: 'Non simulés : vent, incidence, orientation de la fusée, stabilité en supersonique. Vérifiez votre fusée avec un outil dédié avant de voler.',
            qualificationTitle: 'Comparaison avec OpenRocket',
            qualification: 'Les algorithmes sont vérifiés par rapport à une simulation OpenRocket de la fusée Horizon avec le moteur METEOR V3 F54 (la fusée de la démo) : les résultats sont à quelques pour cent près.',
            descent: 'Avant le déploiement, OpenRocket simule la fusée qui retombe avec une incidence, ce qui la freine : la vitesse au déploiement calculée par Meteor est un peu plus élevée (20,6 m/s contre 19,3 m/s).'
        }
    },
    auth: {
        email: 'E-mail',
        password: 'Mot de passe',
        confirmPassword: 'Confirmer le mot de passe',
        signinTitle: 'Connexion à METEOR',
        createAccountLink: 'Créer un compte',
        forgotPassword: 'Mot de passe oublié ?',
        authenticationFailed: 'Échec de l\'authentification',
        tooManyRequests: 'Trop de tentatives, patientez quelques minutes avant de réessayer.',
        signupTitle: 'Créer un compte',
        createAccount: 'Créer le compte',
        activationSent: 'Un lien d\'activation a été envoyé à votre adresse. Pensez à vérifier votre dossier de courriers indésirables.',
        resetTitle: 'Réinitialiser votre mot de passe',
        resetSent: 'Si un compte existe pour cette adresse, un lien de réinitialisation lui a été envoyé. Pensez à vérifier votre dossier de courriers indésirables.',
        resetFailed: 'Impossible d\'envoyer le lien de réinitialisation, vérifiez votre adresse e-mail. Si le problème persiste, contactez-nous.',
        accountValidated: 'Votre compte a été validé',
        tokenNotFound: 'Lien introuvable',
        passwordChanged: 'Votre mot de passe a été modifié',
        newLinkSent: 'Un nouveau lien d\'activation a été envoyé à votre adresse. Pensez à vérifier votre dossier de courriers indésirables.',
        newLinkFailed: 'Impossible d\'envoyer un nouveau lien d\'activation. Si le problème persiste, contactez-nous.',
        newLinkButton: 'Cliquez ici pour recevoir un nouveau lien',
        changePassword: 'Changer le mot de passe',
        passwordMismatch: 'Les mots de passe ne correspondent pas'
    },
    rocket: {
        demoBanner: 'Fusée de démo, en lecture seule : la conception fusée sera bientôt disponible.',
        emptyTitle: 'Concevez votre fusée',
        emptyText: 'Partez d\'une fusée ou d\'un moteur : la simulation du vol utilise la courbe de poussée et la masse de propergol du moteur.',
        emptyRocket: 'Une fusée',
        emptyMotor: 'Un moteur',
        createRocket: 'Créer une fusée',
        openRocket: 'Ouvrir une fusée',
        newRocket: 'Nouvelle fusée',
        saveAs: 'Enregistrer sous',
        untitled: 'Nouvelle fusée',
        unsaved: 'non enregistrée',
        saved: 'Fusée enregistrée',
        saveFailed: 'L\'enregistrement a échoué, veuillez réessayer',
        editMotor: 'Modifier le moteur',
        goToMotorDesign: 'Concevoir un moteur',
        noMotorName: 'Moteur sans nom',
        motorMissing: 'Pas de courbe de poussée : choisissez un de vos moteurs enregistrés, utilisez le moteur de votre dernier calcul ou concevez un moteur.',
        useLastMotor: 'Utiliser le dernier moteur calculé ({name})',
        chooseMotor: 'Choisir un moteur enregistré',
        motorList: {
            title: 'Mes moteurs',
            empty: 'Aucun moteur enregistré : enregistrez d\'abord un moteur dans Conception moteur.',
            select: 'Utiliser ce moteur',
            computeFailed: 'Le calcul du moteur {name} a échoué'
        },
        thrustCurve: {
            choose: 'Moteur du commerce',
            title: 'Moteurs du commerce (thrustcurve.org)',
            name: 'Nom',
            nameHint: 'Nom exact : H128 ou H128W',
            impulseClass: 'Classe',
            manufacturer: 'Fabricant',
            size: 'Dimensions',
            search: 'Rechercher',
            availableOnly: 'Moteurs en vente uniquement',
            start: 'Choisissez une classe, un diamètre ou un fabricant, puis lancez la recherche',
            empty: 'Aucun moteur trouvé',
            truncated: '{value} premiers moteurs sur {max} : affinez la recherche',
            unavailable: 'thrustcurve.org est injoignable, veuillez réessayer plus tard',
            downloadFailed: 'La courbe de poussée de {name} n\'a pas pu être téléchargée',
            attribution: 'Données des moteurs du commerce (la base utilisée par OpenRocket) fournies par'
        },
        eng: {
            import: 'Importer un fichier .eng',
            chooseTitle: 'Moteurs du fichier',
            imported: 'Moteur {name} importé',
            invalid: '{name} n\'est pas un fichier .eng valide : {detail}'
        },
        motorMenu: {
            change: 'Changer de moteur',
            choose: 'Choisir un moteur',
            saved: 'Mes moteurs enregistrés',
            savedHint: 'Conçus dans Conception moteur',
            catalog: 'Moteur du commerce',
            catalogHint: 'Catalogue thrustcurve.org : Aerotech, Cesaroni, Klima…',
            eng: 'Importer un fichier .eng',
            engHint: 'Format RASP, exporté par OpenRocket ou thrustcurve.org',
            last: 'Dernier moteur calculé',
            design: 'Concevoir un moteur',
            designHint: 'Ouvre Conception moteur'
        },
        views: {
            design: 'Conception',
            comparison: 'Comparaison'
        },
        comparison: {
            title: 'Comparer les simulations',
            add: 'Épingler pour comparer',
            addHint: 'Épingler cette simulation pour la comparer avec les suivantes',
            full: '{max} simulations au plus : supprimez-en une pour en ajouter une autre',
            current: 'Simulation actuelle',
            remove: 'Retirer de la comparaison',
            clear: 'Tout effacer',
            hint: 'Meilleures valeurs en vert. Cliquez sur un nom pour le modifier.',
            noResult: 'Aucune simulation à épingler : choisissez un moteur',
            added: 'Simulation épinglée ({count}/{max})',
            show: 'Comparer',
            emptyTitle: 'Comparez jusqu\'à {max} simulations',
            step1: '<b>Épinglez</b> la simulation actuelle',
            step2: '<b>Modifiez</b> la fusée : moteur, ailerons, parachute…',
            step3: '<b>Comparez</b> les apogées, vitesses et trajectoires ici',
            pinCurrent: 'Épingler la simulation actuelle',
            backToDesign: 'Retour à la conception'
        },
        propellantMass: 'Propergol',
        addMass: 'Ajouter une masse',
        removeMass: 'Supprimer la masse',
        stability: 'Stabilité',
        flight: 'Vol',
        disclaimer: 'Vol vertical sans vent, stabilité selon les équations de Barrowman. Les résultats sont des estimations : vérifiez votre fusée avec un outil dédié avant de voler.',
        tabs: {
            structure: 'Structure',
            motor: 'Moteur',
            flight: 'Vol'
        },
        sections: {
            noseCone: 'Ogive',
            bodyTube: 'Tube',
            fins: 'Ailerons',
            masses: 'Autres masses',
            motor: 'Moteur',
            motorMount: 'Dimensions du moteur',
            launch: 'Lancement',
            recovery: 'Récupération'
        },
        legend: {
            cg: 'Centre de gravité',
            cp: 'Centre de poussée aérodynamique',
            motor: 'Moteur',
            masses: 'Autres masses',
            hint: 'Cliquez sur une pièce pour la modifier',
            liftoff: 'Décollage',
            burnout: 'Fin de combustion'
        },
        mass: {
            eyebrow: 'Structure',
            title: 'Masses',
            noseCone: 'Ogive',
            bodyTube: 'Tube',
            fins: 'Ailerons',
            masses: 'Autres masses',
            motorDry: 'Moteur (à vide)',
            propellant: 'Propergol',
            withoutMotor: 'Sans moteur'
        },
        motor: {
            totalImpulse: 'Impulsion totale',
            averageThrust: 'Poussée moyenne',
            burnTime: 'Durée de combustion'
        },
        shapes: {
            OGIVE: 'Ogive tangente',
            CONICAL: 'Conique',
            PARABOLIC: 'Parabolique'
        },
        finCrossSections: {
            SQUARE: 'Carré',
            ROUNDED: 'Arrondi',
            AIRFOIL: 'Aérodynamique'
        },
        fields: {
            shape: 'Forme',
            length: 'Longueur',
            diameter: 'Diamètre',
            massInGram: 'Masse',
            count: 'Nombre d\'ailerons',
            rootChord: 'Emplanture',
            tipChord: 'Saumon',
            span: 'Envergure',
            sweepLength: 'Flèche',
            distanceFromAftEnd: 'Distance au culot',
            thickness: 'Épaisseur',
            crossSection: 'Profil',
            dryMassInGram: 'Masse à vide',
            railLengthInMeter: 'Longueur de rampe',
            launchAltitudeInMeter: 'Altitude du site',
            dragCoefficient: 'Coefficient de traînée',
            parachuteDiameter: 'Diamètre du parachute',
            parachuteDragCoefficient: 'Cd du parachute',
            ejectionDelayInSecond: 'Retard d\'éjection',
            deploymentEvent: 'Déclenchement du parachute',
            name: 'Nom',
            position: 'Position'
        },
        deployment: {
            BURNOUT: 'Retard moteur',
            APOGEE: 'Électronique (après apogée)'
        },
        hints: {
            sweepLength: 'Entre les bords d\'attaque emplanture et saumon',
            finsMass: 'Tous les ailerons',
            finThickness: 'Vide : traînée des ailerons à grande vitesse non calculée',
            dryMass: 'Corps, tuyère, bouchons',
            dragCoefficient: 'Généralement 0,4 à 0,6',
            parachuteDiameter: 'Vide : pas de parachute',
            ejectionDelay: 'Après la combustion, vide : à l\'apogée',
            ejectionDelayApogee: 'Après l\'apogée, vide : à l\'apogée',
            position: 'Position du centre de chaque masse, depuis la pointe.'
        },
        results: {
            stabilityMargin: 'Marge statique',
            burnoutStabilityMargin: 'Marge en fin de combustion',
            cp: 'Centre de poussée (depuis la pointe)',
            liftoffCg: 'Centre de gravité au décollage',
            burnoutCg: 'Centre de gravité en fin de combustion',
            liftoffMass: 'Masse au décollage',
            burnoutMass: 'Masse en fin de combustion',
            apogee: 'Apogée',
            maxVelocity: 'Vitesse max',
            railExitVelocity: 'Vitesse en sortie de rampe',
            groundHitVelocity: 'Vitesse à l\'atterrissage',
            maxAcceleration: 'Accélération max',
            burnoutAltitude: 'Altitude en fin de combustion',
            optimalEjectionDelay: 'Retard d\'éjection optimal',
            deploymentAltitude: 'Altitude d\'ouverture',
            flightTime: 'Durée du vol'
        },
        status: {
            UNSTABLE: 'Instable',
            STABLE: 'Stable',
            OVERSTABLE: 'Trop stable'
        },
        warnings: {
            UNSTABLE: 'La fusée est instable : la marge statique doit être d\'au moins 1 calibre. Agrandissez les ailerons ou ajoutez de la masse dans l\'ogive.',
            OVERSTABLE: 'La fusée est trop stable (marge supérieure à 3 calibres) : elle va se coucher dans le vent.',
            NO_LIFTOFF: 'La poussée du moteur est trop faible pour faire décoller la fusée.',
            LOW_RAIL_EXIT_VELOCITY: 'La vitesse en sortie de rampe est inférieure à 15 m/s : utilisez une rampe plus longue ou un moteur plus puissant.',
            NO_PARACHUTE: 'Pas de parachute : la fusée tombe en chute libre.',
            DEPLOYMENT_AFTER_LANDING: 'Le retard d\'éjection est trop long : la fusée atterrit avant l\'ouverture du parachute.',
            HIGH_DEPLOYMENT_VELOCITY: 'Le parachute s\'ouvre à plus de 20 m/s : réglez le retard d\'éjection sur la valeur optimale.',
            HIGH_LANDING_VELOCITY: 'La vitesse à l\'atterrissage dépasse 7 m/s : utilisez un parachute plus grand.',
            TRANSONIC: 'La fusée dépasse Mach 0,8 : la hausse de traînée près de Mach 1 est estimée, les résultats sont moins précis.',
            SUPERSONIC: 'La fusée dépasse Mach 1 : la stabilité calculée n\'est valable qu\'en subsonique et les ailerons doivent résister au flottement. Vérifiez votre fusée avec un outil dédié.'
        },
        list: {
            title: 'Mes fusées',
            empty: 'Aucune fusée enregistrée',
            open: 'Ouvrir',
            loadFailed: 'Impossible de récupérer la liste des fusées',
            deleteFailed: 'La suppression a échoué'
        },
        chart: {
            time: 'Temps (s)',
            altitude: 'Altitude',
            velocity: 'Vitesse'
        }
    },
    validation: {
        required: 'Champ obligatoire',
        notNumber: 'La valeur n\'est pas un nombre',
        notInteger: 'La valeur n\'est pas un entier',
        greaterThan: 'La valeur doit être > {min}',
        greaterOrEqual: 'La valeur doit être >= {min}',
        range: 'La valeur doit être comprise dans [{min};{max}]',
        maxSize: '{max} caractères max.',
        emailRequired: 'L\'e-mail est obligatoire',
        emailInvalid: 'L\'e-mail doit être valide',
        passwordLength: 'Le mot de passe doit contenir entre 8 et 30 caractères',
        passwordNumber: 'Au moins un chiffre',
        passwordLowercase: 'Au moins une lettre minuscule',
        passwordUppercase: 'Au moins une lettre majuscule',
        passwordSpecial: 'Au moins un caractère spécial',
        passwordWhitespace: 'Pas d\'espace'
    }
}
