export default {
    common: {
        close: 'Chiudi',
        save: 'Salva',
        cancel: 'Annulla',
        reset: 'Reimposta',
        delete: 'Elimina',
        edit: 'Modifica',
        yes: 'Sì',
        no: 'No',
        help: 'Aiuto',
        export: 'Esporta',
        actions: 'Azioni',
        name: 'Nome',
        description: 'Descrizione',
        signIn: 'Accedi',
        signUp: 'Registrati',
        signOut: 'Esci',
        contact: 'Contatti',
        areYouSure: 'Sei sicuro?',
        newBadge: 'nuovo',
        comingSoon: 'Presto disponibile',
        deleteTitle: 'Eliminare "{name}"'
    },
    language: {
        label: 'Lingua'
    },
    nav: {
        home: 'Home',
        homeAria: 'Home di Meteor',
        motorDesign: 'Progettazione motore',
        demo: 'Demo',
        learn: 'Impara la missilistica',
        subtitle: 'Progettazione di motori a razzo a propellente solido',
        rocketDesign: 'Progettazione razzo'
    },
    footer: {
        tagline: 'Meteor · progettazione gratuita di motori a razzo a propellente solido, basata su {jsrm}',
        openSource: 'Open source'
    },
    session: {
        expiredTitle: 'Sessione scaduta',
        expiredText: 'Per continuare a usare METEOR, effettua l\'accesso.'
    },
    userDataExport: {
        action: 'Esporta i miei dati',
        hint: 'Scarica i miei propellenti, motori e razzi in un file JSON',
        error: 'L\'esportazione non è riuscita. Riprova, oppure scrivici a meteor{\'@\'}open-sky.fr.',
        skipped: '{value} elemento/i non è stato possibile esportarli: scrivici a meteor{\'@\'}open-sky.fr per recuperarli.'
    },
    migration: {
        title: 'METEOR si trasferisce',
        text: 'La nuova versione di METEOR è disponibile su {link}. Funziona senza account: propellenti, motori e razzi vengono salvati nel tuo browser.',
        loggedHint: 'Per conservare i tuoi dati, esportali qui, poi importa il file nella pagina Backup della nuova versione.',
        anonymousHint: 'Hai un account? Accedi per esportare i tuoi dati e importarli nella nuova versione.',
        open: 'Vai alla nuova versione',
        importIntoNewVersion: 'Importa nella nuova versione',
        procedureTitle: 'Come trasferire i tuoi dati',
        step1: 'Esporta i tuoi dati: viene scaricato un file JSON con i tuoi propellenti, motori e razzi.',
        step2: 'Apri la pagina Backup della nuova versione: {link}',
        step3: 'Importa lì il file scaricato: i tuoi dati vengono salvati nel tuo browser.',
        dontShowAgain: 'Non mostrare più',
        close: 'Chiudi'
    },
    home: {
        chip: 'Gratuito · Open source · Basato su JSRM',
        title: 'Progetta il tuo {highlight}',
        titleHighlight: 'motore a razzo a propellente solido',
        subtitle: 'Meteor è un\'applicazione moderna e gratuita che ti aiuta a progettare il tuo motore: scegli un propellente e un grano, ottieni spinta, pressione e l\'ugello ottimale in pochi secondi.',
        tryIt: 'Provalo!',
        viewDemo: 'Guarda la demo',
        signup: 'Non hai ancora un account? {link} per salvare i tuoi motori e propellenti.',
        signupLink: 'Registrati su METEOR',
        grainCaption: 'Grano finocyl · simulazione di combustione',
        stats: {
            grains: 'configurazioni di grano',
            any: 'Qualsiasi',
            anyLabel: 'propellente solido',
            free: 'gratuito, senza pubblicità'
        },
        revival: {
            eyebrow: 'Buone notizie',
            title: 'Salvato dall\'IA: Meteor continua a volare!',
            text: 'Meteor doveva chiudere alla fine del 2026. Grazie all\'IA il progetto è stato salvato: la manutenzione e lo sviluppo sono ora portati avanti con l\'aiuto dell\'IA, quindi Meteor continuerà ad aiutarti a progettare i tuoi motori.',
            access: 'Le <b>modalità di accesso</b> all\'applicazione cambieranno. Maggiori dettagli saranno pubblicati qui a breve.'
        },
        why: 'Perché usarlo?',
        whyTitle: 'Tutto ciò che serve per progettare il tuo motore',
        features: {
            free: { title: 'Gratuito', text: 'È gratuito, perché scegliere una soluzione a pagamento?' },
            reliable: { title: 'Risultati affidabili', text: 'Meteor usa lo stesso modello di calcolo del famoso <a href="https://www.nakka-rocketry.net/softw.html#SRM" target="_blank">file Excel SRM</a>' },
            propellant: { title: 'Qualsiasi propellente', text: 'Compatibile con qualsiasi propellente solido' },
            grains: { title: 'Diverse configurazioni di grano', text: 'C slot, end burner, finocyl, cilindro cavo, moon burner, rod and tube, stella' },
            easy: { title: 'Facile da usare', text: 'Compila il modulo, invia, leggi la curva di spinta.' },
            save: { title: 'Salva il tuo lavoro', text: 'Conserva i tuoi motori e propellenti personalizzati nel tuo account.' },
            nozzle: { title: 'Ugello ottimale', text: 'Per impostazione predefinita Meteor calcola il miglior rapporto di espansione dell\'ugello' },
            advanced: { title: 'Configurazione avanzata', text: 'Regola il modello di calcolo con una configurazione avanzata' },
            dimensioning: { title: 'Dimensionamento dell\'ugello', text: 'Ottieni le lunghezze del convergente e del divergente del tuo ugello.' }
        },
        rocket: {
            eyebrow: 'Nuovo modulo',
            title: 'Progettazione del razzo',
            text: 'Costruisci il razzo attorno al tuo motore: ogiva, tubo, alette e masse. Meteor verifica la sua stabilità e simula il volo con la curva di spinta del motore che hai progettato.',
            points: {
                stability: 'Stabilità: centro di pressione (Barrowman), centro di gravità e margine di stabilità al decollo e a fine combustione',
                flight: 'Simulazione del volo: apogeo, velocità massima, velocità di uscita dalla rampa, apertura del paracadute e velocità di atterraggio',
                motor: 'Usa la curva di spinta e la massa di propellente del tuo motore Meteor',
                qualified: 'Risultati confrontati con OpenRocket: apogeo entro l\'1 %'
            },
            viewDemo: 'Vedi la demo',
            caption: 'Horizon · motore Meteor V3 F54'
        },
        roadmap: 'Roadmap',
        nextFeatures: 'Prossime funzionalità',
        roadmapItems: {
            erosive: 'Assistente alla progettazione per la combustione erosiva',
            compare: 'Confronto di più configurazioni di motore sullo stesso grafico',
            optimization: 'Ottimizzazione automatica della configurazione (es: trovare il miglior diametro del canale)'
        },
        requestFeature: 'Richiedi una funzionalità',
        about: {
            eyebrow: 'Informazioni su JSRM',
            title: 'Java Solid Rocket Motor',
            library: 'Meteor usa la <a href="https://github.com/jbgust/jsrm" target="_blank">libreria JSRM</a> come modello di calcolo.',
            anyPropellant: 'Funziona con qualsiasi propellente solido',
            manyGrains: 'Supporta molte configurazioni di grano',
            nakka: 'JSRM è l\'implementazione Java del file Excel SRM creato da <a href="https://www.nakka-rocketry.net/author.html" target="_blank">Richard Nakka</a>.'
        }
    },
    news: {
        releaseNotes: 'Note di rilascio',
        whatsNew: 'Novità!'
    },
    learn: {
        eyebrow: 'Risorse',
        title: 'Impara la missilistica',
        subtitle: 'Video, articoli ed esperimenti della comunità di missilistica amatoriale.',
        explore: 'Esplora',
        youtube: 'Youtube',
        rocketeerTitle: 'The Rocketeer',
        rocketeerText: '🚀 Benvenuto su The Rocketeer! 🚀<br/>Sono Chuck, un hobbista appassionato e razzomodellista Tripoli di livello 2 che ama progettare, costruire e lanciare razzi. Su questo canale troverai progetti fai-da-te, tra cui modelli originali come la mia ultima creazione, l\'Avenger, tutorial, esperimenti e lanci emozionanti.',
        nakkaTitle: 'Richard Nakka\'s Experimental Rocketry',
        nakkaText: 'Questo sito è dedicato all\'appassionante attività della missilistica sperimentale amatoriale!<br/>Il mio obiettivo con questo sito è condividere esperienze, idee e dettagli tecnici della missilistica sperimentale amatoriale con chiunque nel mondo abbia lo stesso interesse. È anche il mio sogno contribuire a ispirare una nuova generazione di ingegneri e scienziati che un giorno ci porteranno su Marte e oltre...',
        openSkyTitle: 'Astromodélisme — Open-Sky',
        openSkyText: 'Razzi, motori ed elettronica di volo fatti in casa (2016 – 2024).<br/>Due programmi di razzi (Zephyr, Horizon), tre generazioni di motori a propellente solido (ChoKno, METEOR, HPRM) testati al banco di spinta, elettronica di volo autocostruita, piani FreeCAD, simulazioni OpenRocket e un registro di 40 voli. Il sito è in francese.'
    },
    tool: {
        newMotor: 'Nuovo motore',
        duplicate: 'Duplica il motore',
        openMotor: 'Apri un motore',
        metric: 'METRICO',
        imperial: 'IMPERIALE',
        documentation: 'Documentazione',
        defaultUnitInfo: 'Per impostazione predefinita usi le unità metriche. Puoi cambiarle qui sopra.',
        unitChangeInfo: 'Cambiare unità <b>non converte i valori</b> del modulo. Controlla i tuoi valori, anche nelle <b>impostazioni avanzate</b> e nel tuo <b>propellente personalizzato</b>.',
        demoBanner: 'Motore demo, sola lettura',
        tryIt: 'Provalo!',
        results: 'Risultati',
        motorPerformance: 'Prestazioni del motore',
        hidePerformance: 'Nascondi le prestazioni',
        showPerformance: 'Mostra le prestazioni',
        restoreLast: 'Ripristina la configurazione precedente',
        compareMotors: 'Confronta i motori',
        compareTooltip: 'Confronta con il motore precedente',
        removeReference: 'Rimuovi il riferimento',
        useAsReference: 'Usa come riferimento',
        referenceTooltip: 'Usa questo motore come riferimento per tutti i confronti, invece del motore del calcolo precedente.',
        simulation: 'Simulazione',
        thrustCurve: 'Curva di spinta',
        propellantDeleted: 'Hai eliminato il propellente di questo motore, scegline uno nuovo',
        motorNotFound: 'Questo motore non esiste più',
        motorInvalid: 'Il tuo motore "{name}" non è valido',
        motorSaved: 'Motore salvato',
        saveFailed: 'Salvataggio non riuscito per un motivo sconosciuto! Contatta il supporto.',
        duplicateName: 'Due motori non possono avere lo stesso nome, cambialo prima di salvare il nuovo motore'
    },
    motor: {
        section: 'Motore',
        sectionPropellant: 'Propellente e camera',
        name: 'Nome del motore',
        propellant: 'Propellente:',
        managePropellant: 'Gestisci i propellenti',
        chamberDiameter: 'Diametro della camera di combustione',
        chamberLength: 'Lunghezza della camera di combustione',
        chamberLengthHint: 'Dalla paratia alla gola',
        throatDiameter: 'Diametro della gola',
        nameExists: 'Esiste già un motore con questo nome, cambialo.'
    },
    propellantNames: {
        KNSB_FINE: 'Sorbitolo (KNSB - ossidante macinato fine)',
        KNSB_COARSE: 'Sorbitolo (KNSB - ossidante macinato grossolanamente)',
        KNSU: 'Saccarosio (KNSU)',
        KNDX: 'Destrosio (KNDX)',
        KNER_COARSE: 'Eritritolo (KNER - ossidante macinato grossolanamente)',
        KNMN_COARSE: 'Mannitolo (KNMN - ossidante macinato grossolanamente)',
        KNXY: 'Xilitolo (KNXY)',
        KNFR: 'Fruttosio (KNFR)',
        KNPSB: 'Nitrato+perclorato di potas. (KNPSB)'
    },
    grain: {
        section: 'Grano',
        configuration: 'Configurazione del grano',
        howTo: 'Come configurare il grano?',
        types: {
            C_SLOT: 'C slot',
            END_BURNER: 'End burner (combustione frontale)',
            FINOCYL: 'Finocyl',
            HOLLOW: 'Cilindro cavo',
            MOON_BURNER: 'Moon burner (canale eccentrico)',
            ROD_TUBE: 'Rod and tube (barra e tubo)',
            STAR: 'Stella'
        },
        surfaces: {
            exposed: 'Esposta',
            inhibited: 'Inibita'
        },
        coreDiameter: 'Diametro del canale',
        outerDiameter: 'Diametro esterno del grano',
        segmentLength: 'Lunghezza del segmento',
        numberOfSegments: 'Numero di segmenti',
        coreSurface: 'Superficie del canale',
        outerSurface: 'Superficie esterna',
        endsSurface: 'Superfici delle estremità',
        core: 'Diametro del canale',
        finWidth: 'Larghezza delle alette',
        finDiameter: 'Diametro delle alette',
        finCount: 'Numero di alette',
        innerDiameter: 'Diametro interno',
        starDiameter: 'Diametro della stella',
        branches: 'Numero di punte',
        holeDiameter: 'Diametro del foro',
        holeDepth: 'Profondità del foro',
        coreOffset: 'Scostamento del canale',
        slotWidth: 'Larghezza della fessura',
        slotDepth: 'Profondità della fessura',
        slotOffset: 'Scostamento della fessura',
        rodDiameter: 'Diametro della barra',
        tubeOuterDiameter: 'Diametro esterno del tubo',
        tubeInnerDiameter: 'Diametro interno del tubo'
    },
    preview: {
        crossSection: 'Sezione trasversale',
        crossSectionAria: 'Sezione trasversale: {grain}',
        sideCut: 'Sezione longitudinale (lato ugello →)',
        sideAria: 'Sezione longitudinale del grano end burner',
        play: 'Avvia l\'animazione della combustione',
        pause: 'Metti in pausa l\'animazione della combustione',
        webBurnt: 'Spessore bruciato: {burnt} / {web} {unit} ({percent}%)',
        noExposedSurface: 'Nessuna superficie esposta nella sezione: niente da animare.',
        fillDimensions: 'Inserisci le dimensioni del grano per vederne la forma.',
        chamberLine: 'Linea tratteggiata: camera di combustione',
        warnings: {
            coreTooLarge: 'Il diametro del canale deve essere minore del diametro esterno',
            finTooLarge: 'Il diametro delle alette deve essere minore del diametro esterno',
            starTooLarge: 'Il diametro della stella deve essere minore del diametro esterno',
            holeTooLarge: 'Il diametro del foro deve essere minore del diametro esterno',
            holeTooDeep: 'Il foro è più profondo del segmento',
            coreOffsetTooLarge: 'Il canale (diametro + scostamento) supera il diametro esterno',
            slotTooDeep: 'La fessura è più profonda del diametro esterno',
            tubeInnerTooLarge: 'Il diametro interno del tubo deve essere minore del diametro esterno del tubo',
            rodTooLarge: 'Il diametro della barra deve essere minore del diametro interno del tubo',
            grainTooLarge: 'Il grano è più grande della camera di combustione'
        }
    },
    run: {
        advanced: 'Configurazione avanzata',
        submit: 'Calcola',
        failed: 'Calcolo non riuscito',
        readDocumentation: 'Leggi la documentazione',
        inProgress: 'Calcolo in corso ...',
        unknownError: 'Calcolo non riuscito per un errore sconosciuto',
        serverBusyTitle: 'Server occupato',
        serverBusy: 'METEOR è molto occupato: molti motori sono in fase di calcolo.',
        serverBusyDetail: 'I grani a stella, finocyl, C-slot, moon burner e end burner vengono calcolati uno dopo l\'altro per proteggere il server, e la coda di attesa è piena. Il tuo motore non è il problema: riprova tra qualche istante.',
        dimensionsError: 'La "lunghezza della camera di combustione" deve essere >= "lunghezza del segmento" per il "numero di segmenti". Altrimenti il grano non entrerà nel motore. Aumenta la lunghezza della camera e/o riduci la lunghezza o il numero dei segmenti.'
    },
    advanced: {
        title: 'Impostazioni avanzate',
        densityRatio: 'Rapporto di densità del propellente:',
        nozzleErosion: 'Erosione dell\'ugello:',
        combustionEfficiency: 'Rendimento della combustione:',
        ambientPressure: 'Pressione ambiente:',
        erosiveThreshold: 'Soglia del rapporto di area per la combustione erosiva:',
        erosiveVelocity: 'Coefficiente di velocità della combustione erosiva:',
        nozzleEfficiency: 'Rendimento dell\'ugello:',
        optimalNozzle: 'Ugello ottimale',
        expansionRatio: 'Rapporto di espansione dell\'ugello:',
        discard: 'Annulla modifiche'
    },
    performance: {
        class: 'Classe',
        thrustTime: 'Durata della spinta',
        maxThrust: 'Spinta max',
        totalImpulse: 'Impulso totale',
        specificImpulse: 'Impulso specifico',
        maxPressure: 'Pressione max',
        averagePressure: 'Pressione media',
        exitSpeed: 'Velocità di uscita dall\'ugello',
        grainMass: 'Massa iniziale del grano',
        before: 'Prima: {value}',
        portThroat: 'Il tuo rapporto canale/gola è {ratio}, può essere un problema',
        portThroatTip: 'Allargare il canale è un buon modo per risolvere il problema. Tranne che per motori con rapporto L/D estremo, nessuna parte del canale dovrebbe essere più piccola del diametro della gola.',
        lowKn: 'KN basso.',
        lowKnTip: 'Il KN è il rapporto tra l\'area di combustione e l\'area della gola. Con un KN basso il risultato è approssimativo e il motore può avere una combustione instabile (chuffing). Per aumentarlo usa un canale più largo e/o riduci il diametro della gola.',
        optimalNozzle: 'Ugello ottimale con un rapporto di espansione di {ratio}'
    },
    nozzle: {
        button: 'Progettazione ugello',
        title: 'Strumento di progettazione dell\'ugello',
        formInvalid: 'Il modulo deve essere valido per chiudere la finestra',
        convergenceAngle: 'Angolo del convergente',
        divergenceAngle: 'Angolo del divergente',
        convergenceLength: 'Lunghezza del convergente:',
        divergenceLength: 'Lunghezza del divergente:',
        exitDiameter: 'Diametro di uscita:',
        legend: 'Legenda',
        close: 'chiudi'
    },
    rasp: {
        title: 'Esportazione RASP',
        motorDiameter: 'Diametro del motore:',
        motorLength: 'Lunghezza del motore:',
        motorWeight: 'Massa del motore:',
        delay: 'Ritardo:',
        delayHint: 'Elenco dei ritardi disponibili, separati da trattini. Se il motore ha una carica di espulsione senza ritardo usa "0", se non ha alcuna carica di espulsione usa "P" (tappato).',
        invalidFormat: 'Formato non valido. {hint}',
        exportFailed: 'Esportazione non riuscita per un errore sconosciuto'
    },
    motors: {
        title: 'Motori a razzo',
        run: 'Avvia il calcolo',
        loadFailed: 'Impossibile recuperare l\'elenco dei motori',
        deleteFailed: 'Eliminazione non riuscita'
    },
    propellants: {
        title: 'Propellenti',
        newPropellant: 'Nuovo propellente',
        deleteText: 'Se alcuni motori usano questo propellente, dovrai sceglierne un altro per usarli. Vuoi davvero eliminarlo?',
        loadFailed: 'Impossibile recuperare l\'elenco dei propellenti',
        deleteFailed: 'Eliminazione non riuscita'
    },
    propellantEditor: {
        title: 'Propellente personalizzato',
        unit: 'Unità',
        metric: 'Metrico',
        imperial: 'Imperiale',
        name: 'Nome del propellente',
        specificHeatRatio: 'Rapporto dei calori specifici',
        density: 'Densità',
        molarMass: 'Massa molare',
        molarMassHint: 'Prova 45 se non conosci questo valore',
        useComplexBurnRate: 'Usa coefficienti di combustione ed esponenti di pressione per intervallo',
        burnRateCoefficient: 'Coefficiente di velocità di combustione',
        pressureExponent: 'Esponente di pressione',
        burnRateHint: 'Il valore è diverso tra SI e imperiale',
        setChamberTemperature: 'Imposta la temperatura della camera',
        cstar: 'C*',
        chamberTemperature: 'Temperatura della camera',
        useK2ph: 'Usa il rapporto dei calori specifici per flusso bifase',
        k2phHint: 'Rapporto dei calori specifici per flusso bifase',
        nameExists: 'Esiste già un propellente con questo nome, cambialo.',
        defaultName: 'Il mio propellente',
        saveFailed: 'Salvataggio non riuscito per un motivo sconosciuto. Contatta il supporto.',
        duplicateName: 'Due propellenti non possono avere lo stesso nome, cambialo prima di salvare',
        formInvalid: 'il modulo non è valido'
    },
    burnData: {
        title: 'Dati di combustione',
        fromPressure: 'Dalla pressione (inclusa):',
        toPressure: 'Alla pressione (esclusa):',
        burnRateCoefficient: 'Coefficiente di velocità di combustione:',
        pressureExponent: 'Esponente di pressione:',
        toGreaterThanFrom: 'La pressione finale deve essere maggiore della pressione iniziale',
        infoNoOverlap: 'Gli intervalli di pressione non devono sovrapporsi.',
        infoNotCovered: 'Se la camera di combustione raggiunge una pressione non coperta dai tuoi dati, il calcolo fallirà.',
        infoBounds: 'Indica limiti di pressione che comprendano tutto l\'intervallo raggiunto dal tuo motore.',
        invalid: 'I dati di combustione non devono essere vuoti né contenere valori errati.',
        noData: 'Nessun dato di combustione',
        add: 'aggiungi',
        range: 'da {from} a {to} {unit}',
        pressure: 'Pressione',
        coefficient: 'Coeff. di combustione',
        exponent: 'Esp. di pressione'
    },
    chart: {
        burnTime: 'Tempo di combustione (s)',
        kn: 'KN',
        pressure: 'Pressione in camera',
        massFlowRate: 'Portata massica',
        grainMass: 'Massa del grano',
        thrust: 'Spinta',
        previous: '{name} (precedente)',
        loading: 'Caricamento del risultato...',
        exportChart: 'Esporta il grafico'
    },
    help: {
        eyebrow: 'Documentazione',
        close: 'Chiudi',
        title: 'Manuale di Meteor',
        contents: 'Sommario',
        sections: {
            start: 'Per iniziare',
            propellant: 'Propellenti',
            grains: 'Configurazioni del grano',
            results: 'Risultati',
            nozzle: 'Ugello',
            advanced: 'Impostazioni avanzate',
            save: 'Salvare, aprire e unità',
            rasp: 'Esportazione RASP e OpenRocket'
        },
        start: {
            intro: 'Meteor calcola le prestazioni di un motore a razzo a propellente solido a partire dal propellente, dal grano e dalla gola dell\'ugello, con il modello del file Excel SRM di Richard Nakka (libreria JSRM).',
            steps: {
                propellant: 'Scegli un <b>propellente</b>: uno fornito o il tuo propellente personalizzato.',
                chamber: 'Inserisci il diametro e la lunghezza della <b>camera di combustione</b> (dal fondo alla gola) e il <b>diametro della gola</b> dell\'ugello.',
                grain: 'Scegli la <b>configurazione del grano</b> e le sue dimensioni: l\'anteprima disegna il grano mentre scrivi.',
                compute: 'Clicca su <b>Calcola</b> per calcolare il motore.',
                results: 'Leggi i <b>risultati</b>: classe del motore, curva di spinta, pressione, avvisi e dimensioni dell\'ugello.',
                save: '<b>Salva</b> il motore nel tuo account, confrontalo con il precedente o esportalo in formato RASP.'
            },
            rocket: 'Una volta calcolato il motore, la schermata Progettazione razzo usa la sua curva di spinta e la sua massa di propellente per verificare la stabilità del razzo e simularne il volo.'
        },
        propellant: {
            builtIn: 'Propellenti forniti, con i dati di velocità di combustione di Richard Nakka:',
            customTitle: 'Propellenti personalizzati',
            custom: 'Con Gestisci i propellenti, crea il tuo propellente: densità, rapporto dei calori specifici, massa molare (prova 45 se non la conosci), temperatura di camera o C*, coefficiente di velocità di combustione ed esponente di pressione. Sono salvati nel tuo account.',
            burnRate: 'Quando la legge di velocità di combustione cambia con la pressione, usa la velocità di combustione complessa: un coefficiente e un esponente di pressione per ogni intervallo di pressione. Gli intervalli non devono sovrapporsi e devono coprire tutte le pressioni raggiunte nella camera, altrimenti il calcolo fallisce. Il coefficiente di velocità di combustione non è lo stesso in unità SI e imperiali.'
        },
        grains: {
            intro: 'Il grano è composto da uno o più segmenti della stessa forma, posti nella camera di combustione. La loro lunghezza totale non deve superare la lunghezza della camera.',
            motorAlt: 'Motore: camera di combustione, segmenti del grano e ugello',
            preview: 'L\'anteprima disegna la sezione del grano mentre compili il modulo, e la sua animazione mostra come brucia il grano.',
            surfacesTitle: 'Superfici di combustione',
            surfaces: 'Una superficie «Esposta» brucia. Una superficie «Inibita» (coperta da un inibitore o incollata alla camera) non brucia.',
            outerSurface: 'Superficie esterna',
            endSurface: 'Superfici delle estremità',
            coreSurface: 'Superficie del canale'
        },
        grainTexts: {
            hollow: 'Cilindro con un canale centrale (grano BATES quando le estremità sono esposte): il grano più semplice da colare, con una spinta abbastanza neutra.',
            finocyl: 'Canale circondato da alette (fessure): le alette aumentano la superficie di combustione all\'accensione e danno una forte spinta iniziale.',
            star: 'Canale a forma di stella: diametri esterno e interno, diametro della stella (punte dei bracci) e numero di bracci. La superficie di combustione resta quasi costante.',
            moonburner: 'Cilindro cavo con il canale spostato rispetto all\'asse: una spinta lunga e decrescente, spesso usata per i motori di crociera.',
            rodTube: 'Un tubo e una barra posta al suo centro bruciano contemporaneamente: la superficie di combustione resta quasi costante.',
            cSlot: 'Grano con una fessura longitudinale, con o senza canale centrale: la fessura aumenta la superficie di combustione iniziale.',
            endburner: 'Il grano brucia dalla sua estremità posteriore, come una sigaretta: una spinta bassa per molto tempo. Si può forare l\'estremità per aumentare la spinta iniziale.'
        },
        results: {
            intro: 'Dopo il calcolo, Meteor mostra le prestazioni del motore:',
            items: {
                class: 'Lettera della classe di impulso totale seguita dalla spinta media in newton, per esempio H190.',
                totalImpulse: 'Integrale della spinta durante il tempo di combustione.',
                specificImpulse: 'Impulso totale diviso per il peso del propellente: il rendimento del propellente e dell\'ugello.',
                thrust: 'Spinta più alta della curva.',
                pressure: 'Pressione massima nella camera: verifica che il tubo e le chiusure la sopportino con un margine di sicurezza.',
                exitSpeed: 'Velocità dei gas all\'uscita dell\'ugello, in Mach.',
                grainMass: 'Massa di propellente all\'accensione.'
            },
            charts: 'Il grafico mostra la spinta, la pressione di camera, il KN, la portata massica e la massa del grano in funzione del tempo. Puoi esportare il grafico.',
            compare: 'Ogni calcolo è confrontato con il precedente: i valori precedenti sono mostrati accanto ai nuovi e sul grafico. Usa un motore come riferimento per confrontare con esso tutti i calcoli successivi.',
            warningsTitle: 'Avvisi',
            portThroatTitle: 'Rapporto canale/gola.'
        },
        nozzle: {
            optimal: 'Per impostazione predefinita, Meteor calcola il rapporto di espansione ottimale dell\'ugello per la pressione ambiente, e il diametro di uscita dell\'ugello. Puoi inserire il tuo rapporto di espansione nelle impostazioni avanzate.',
            tool: 'Lo strumento Progettazione ugello fornisce le lunghezze del convergente e del divergente a partire dai loro angoli.'
        },
        advanced: {
            intro: 'Le impostazioni avanzate regolano il modello di calcolo. Mantieni i valori predefiniti se non li conosci.',
            setting: 'Parametro',
            defaultValue: 'Predefinito',
            description: 'Descrizione',
            items: {
                densityRatio: 'Rapporto tra la densità reale del grano e la densità ideale del propellente (bolle d\'aria, qualità della colata).',
                combustionEfficiency: 'Parte dell\'energia teorica realmente liberata dalla combustione.',
                nozzleEfficiency: 'Perdite dell\'ugello: divergenza, attriti, flusso bifase.',
                nozzleErosion: 'Aumento del diametro della gola durante la combustione.',
                ambientPressure: 'Pressione attorno all\'uscita dell\'ugello: 0,101 MPa al livello del mare.',
                erosiveThreshold: 'Rapporto delle aree canale/gola al di sotto del quale viene calcolata la combustione erosiva.',
                erosiveVelocity: 'Intensità della combustione erosiva, 0 per ignorarla.',
                optimalNozzle: 'Calcola il rapporto di espansione ottimale. Deseleziona per inserire il tuo rapporto di espansione.'
            }
        },
        save: {
            account: 'Registrati per salvare i tuoi motori e i tuoi propellenti personalizzati nel tuo account e aprirli da qualsiasi computer.',
            actions: 'La barra degli strumenti crea un nuovo motore, duplica, apre e salva il motore corrente. Ripristina la configurazione precedente riporta il motore del calcolo precedente.',
            units: 'Scegli le unità METRICO o IMPERIALE sopra il modulo. Cambiare unità <b>non converte i valori</b> già inseriti: controllali, anche nelle impostazioni avanzate e nei propellenti personalizzati.'
        },
        rasp: {
            intro: 'L\'esportazione RASP salva la curva di spinta del motore in un file .eng, usato da altre applicazioni come <a href="https://openrocket.info/" target="_blank">OpenRocket</a>, un simulatore di razzi gratuito.',
            fields: 'Inserisci il diametro, la lunghezza e il peso totale del motore (tubo e propellente) e i ritardi disponibili: trattini tra i ritardi, 0 per una carica di espulsione senza ritardo, P per un motore senza carica.',
            import: 'In OpenRocket, aggiungi la cartella del file .eng alle curve di spinta personalizzate nelle preferenze: il motore appare allora nell\'elenco dei motori.',
            format: 'Maggiori informazioni sul formato RASP:'
        }
    },
    rocketHelp: {
        title: 'Manuale della progettazione razzo',
        sections: {
            start: 'Per iniziare',
            conventions: 'Convenzioni',
            structure: 'Struttura',
            motor: 'Motore',
            flight: 'Volo',
            results: 'Risultati',
            model: 'Modello e limiti'
        },
        start: {
            intro: 'La progettazione razzo costruisce un razzo monostadio attorno al motore calcolato in Progettazione motore, ne verifica la stabilità e ne simula il volo.',
            steps: {
                motor: 'Calcola un <b>motore</b> in Progettazione motore, oppure apri un razzo salvato.',
                structure: 'Descrivi la <b>struttura</b>: ogiva, tubo e alette, con la loro massa.',
                masses: 'Aggiungi le <b>altre masse</b> (paracadute, elettronica, carico utile) nella loro posizione.',
                flight: 'Imposta il <b>volo</b>: rampa di lancio, coefficiente di resistenza, paracadute e la sua apertura.',
                results: 'I <b>risultati</b> sono calcolati automaticamente dopo ogni modifica: stabilità, apogeo, velocità e avvisi.',
                save: '<b>Salva</b> il razzo nel tuo account per riaprirlo più tardi.'
            }
        },
        conventions: {
            units: 'Le lunghezze sono in millimetri e le masse in grammi, tranne la lunghezza della rampa e l\'altitudine del sito, in metri.',
            positions: 'Le posizioni sono misurate dalla punta dell\'ogiva. Le masse sono poste nel loro centro di gravità.',
            motor: 'La parte posteriore del motore è a filo con la parte posteriore del tubo.',
            diameter: 'Il diametro esterno del tubo è il diametro di riferimento del razzo: il margine di stabilità è espresso in calibri di questo diametro. Il diametro del motore può essere uguale (razzo a diametro minimo).'
        },
        structure: {
            noseCone: 'Ogiva tangente, conica o parabolica, con la sua lunghezza e massa. Il suo centro di gravità è calcolato come quello di un guscio sottile.',
            bodyTube: 'Lunghezza, diametro esterno e massa del tubo. Il suo centro di gravità è a metà del tubo. Se il razzo ha più tubi, inserisci la loro lunghezza totale con massa nulla, e aggiungi la massa di ogni tubo come altra massa nel proprio centro di gravità.',
            fins: 'Alette trapezoidali, da 3 a 8. La massa è quella dell\'insieme delle alette.',
            noseSide: 'ogiva',
            masses: 'Paracadute, elettronica, giunti, carico utile: inserisci ogni massa nella posizione del suo centro di gravità. Sono disegnate sul razzo e spostano il suo centro di gravità.'
        },
        motor: {
            curve: 'La curva di spinta e la massa di propellente vengono da Progettazione motore: usa il motore dell\'ultimo calcolo o modifica il motore salvato del razzo.',
            dimensions: 'Inserisci la lunghezza, il diametro e la massa a vuoto del motore (tubo, ugello, chiusure): Progettazione motore non li calcola.'
        },
        flight: {
            railLengthInMeter: 'Lunghezza della rampa o dell\'asta di lancio: il razzo è guidato finché non la lascia.',
            launchAltitudeInMeter: 'Altitudine del sito di lancio, per la densità dell\'aria (atmosfera standard ISA).',
            dragCoefficient: 'Coefficiente di resistenza del razzo a bassa velocità (Mach 0,3). Di solito da 0,4 a 0,6: OpenRocket lo fornisce per il tuo razzo. Oltre, la sua variazione con il Mach viene aggiunta automaticamente.',
            parachuteDiameter: 'Vuoto se non c\'è paracadute.',
            parachuteDragCoefficient: 'Circa 0,8 per un paracadute rotondo.',
            ejectionDelayInSecond: 'Ritardo prima dell\'apertura del paracadute. Vuoto: apertura all\'apogeo.',
            burnout: 'ritardo pirotecnico del motore, il ritardo parte dalla fine della combustione.',
            apogee: 'altimetro, il ritardo parte dall\'apogeo.'
        },
        results: {
            stabilityMargin: 'Distanza tra il centro di gravità e il centro di pressione, in calibri. Tra 1 e 3 calibri il razzo è stabile, sotto 1 è instabile, sopra 3 è sovrastabile e si orienta controvento. Viene fornito anche il margine a fine combustione.',
            cp: 'Centro di pressione, calcolato con le equazioni di Barrowman (ogiva e alette).',
            liftoffCg: 'Centro di gravità con il motore pieno. Avanza durante la combustione.',
            apogee: 'Altitudine più alta sopra il sito di lancio, e il tempo per raggiungerla.',
            maxVelocity: 'Velocità e numero di Mach più alti. Oltre Mach 0,8 l\'aumento della resistenza è stimato: i risultati sono meno precisi.',
            railExitVelocity: 'Velocità all\'uscita dalla rampa: almeno 15 m/s per un volo stabile.',
            optimalEjectionDelay: 'Ritardo tra la fine della combustione e l\'apogeo: il miglior ritardo del motore. Il paracadute dovrebbe aprirsi sotto i 20 m/s.',
            groundHitVelocity: 'Velocità di discesa sotto paracadute: al massimo 7 m/s.',
            warnings: 'Gli avvisi spiegano cosa cambiare quando un valore esce da questi limiti.'
        },
        model: {
            stability: 'Stabilità: equazioni di Barrowman per l\'ogiva e le alette (il tubo non genera portanza), con angolo di attacco nullo.',
            flight: 'Volo: simulazione verticale a un grado di libertà, integrazione Runge-Kutta 4, atmosfera standard ISA, massa di propellente consumata in proporzione all\'impulso.',
            drag: 'Resistenza: il coefficiente di resistenza inserito fino a Mach 0,3, poi la sua variazione con il Mach calcolata come in OpenRocket: resistenza d\'onda dell\'ogiva, resistenza di base, resistenza di pressione delle alette (spessore e profilo) e diminuzione dell\'attrito.',
            limits: 'Non simulati: vento, angolo di attacco, assetto del razzo, stabilità supersonica. Verifica il razzo con uno strumento dedicato prima di volare.',
            qualificationTitle: 'Confronto con OpenRocket',
            qualification: 'Gli algoritmi sono verificati rispetto a una simulazione OpenRocket del razzo Horizon con il motore METEOR V3 F54 (il razzo della demo): i risultati differiscono di pochi punti percentuali.',
            descent: 'Prima dell\'apertura, OpenRocket simula il razzo che ricade con un angolo di attacco, che lo frena: la velocità all\'apertura calcolata da Meteor è un po\' più alta (20,6 m/s contro 19,3 m/s).'
        }
    },
    auth: {
        email: 'E-mail',
        password: 'Password',
        confirmPassword: 'Conferma la password',
        signinTitle: 'Accedi a METEOR',
        createAccountLink: 'Crea un account',
        forgotPassword: 'Password dimenticata?',
        authenticationFailed: 'Autenticazione non riuscita',
        tooManyRequests: 'Troppi tentativi, attendi qualche minuto prima di riprovare.',
        signupTitle: 'Crea un account',
        createAccount: 'Crea l\'account',
        activationSent: 'Un link di attivazione è stato inviato al tuo indirizzo. Controlla anche la cartella spam.',
        resetTitle: 'Reimposta la password',
        resetSent: 'Se esiste un account per questo indirizzo, gli è stato inviato un link per reimpostare la password. Controlla anche la cartella spam.',
        resetFailed: 'Impossibile inviare il link, controlla il tuo indirizzo e-mail. Se il problema persiste, contattaci.',
        accountValidated: 'Il tuo account è stato convalidato',
        tokenNotFound: 'Link non trovato',
        passwordChanged: 'La tua password è stata modificata',
        newLinkSent: 'Un nuovo link di attivazione è stato inviato al tuo indirizzo. Controlla anche la cartella spam.',
        newLinkFailed: 'Impossibile inviare un nuovo link di attivazione. Se il problema persiste, contattaci.',
        newLinkButton: 'Clicca qui per ricevere un nuovo link',
        changePassword: 'Cambia la password',
        passwordMismatch: 'Le password non corrispondono'
    },
    rocket: {
        demoBanner: 'Razzo demo, sola lettura: la progettazione del razzo sarà presto disponibile.',
        emptyTitle: 'Progetta il tuo razzo',
        emptyText: 'Parti da un razzo o da un motore: la simulazione del volo usa la curva di spinta e la massa di propellente del motore.',
        emptyRocket: 'Un razzo',
        emptyMotor: 'Un motore',
        createRocket: 'Crea un razzo',
        openRocket: 'Apri un razzo',
        newRocket: 'Nuovo razzo',
        saveAs: 'Salva con nome',
        untitled: 'Nuovo razzo',
        unsaved: 'non salvato',
        saved: 'Razzo salvato',
        saveFailed: 'Salvataggio non riuscito, riprova',
        editMotor: 'Modifica il motore',
        goToMotorDesign: 'Progetta un motore',
        noMotorName: 'Motore senza nome',
        motorMissing: 'Nessuna curva di spinta: scegli uno dei tuoi motori salvati, usa il motore del tuo ultimo calcolo o progetta un motore.',
        useLastMotor: 'Usa l\'ultimo motore calcolato ({name})',
        chooseMotor: 'Scegli un motore salvato',
        motorList: {
            title: 'I miei motori',
            empty: 'Nessun motore salvato: salva prima un motore in Progettazione motore.',
            select: 'Usa questo motore',
            computeFailed: 'Il calcolo del motore {name} non è riuscito'
        },
        thrustCurve: {
            choose: 'Motore commerciale',
            title: 'Motori commerciali (thrustcurve.org)',
            name: 'Nome',
            nameHint: 'Nome esatto: H128 o H128W',
            impulseClass: 'Classe',
            manufacturer: 'Produttore',
            size: 'Dimensioni',
            search: 'Cerca',
            availableOnly: 'Solo motori in vendita',
            start: 'Scegli una classe, un diametro o un produttore, poi avvia la ricerca',
            empty: 'Nessun motore trovato',
            truncated: 'Primi {value} motori su {max}: affina la ricerca',
            unavailable: 'thrustcurve.org non è raggiungibile, riprova più tardi',
            downloadFailed: 'Impossibile scaricare la curva di spinta di {name}',
            attribution: 'Dati dei motori commerciali (il database usato da OpenRocket) forniti da'
        },
        eng: {
            import: 'Importa un file .eng',
            chooseTitle: 'Motori del file',
            imported: 'Motore {name} importato',
            invalid: '{name} non è un file .eng valido: {detail}'
        },
        motorMenu: {
            change: 'Cambia motore',
            choose: 'Scegli un motore',
            saved: 'I miei motori salvati',
            savedHint: 'Progettati in Progettazione motore',
            catalog: 'Motore commerciale',
            catalogHint: 'Catalogo thrustcurve.org: Aerotech, Cesaroni, Klima…',
            eng: 'Importa un file .eng',
            engHint: 'Formato RASP, esportato da OpenRocket o thrustcurve.org',
            last: 'Ultimo motore calcolato',
            design: 'Progetta un motore',
            designHint: 'Apre Progettazione motore'
        },
        views: {
            design: 'Progettazione',
            comparison: 'Confronto'
        },
        comparison: {
            title: 'Confronta le simulazioni',
            add: 'Fissa per confrontare',
            addHint: 'Fissa questa simulazione per confrontarla con le successive',
            full: 'Al massimo {max} simulazioni: rimuovine una per aggiungerne un\'altra',
            current: 'Simulazione attuale',
            remove: 'Rimuovi dal confronto',
            clear: 'Cancella tutto',
            hint: 'Valori migliori in verde. Clicca su un nome per modificarlo.',
            noResult: 'Nessuna simulazione da fissare: scegli un motore',
            added: 'Simulazione fissata ({count}/{max})',
            show: 'Confronta',
            emptyTitle: 'Confronta fino a {max} simulazioni',
            step1: '<b>Fissa</b> la simulazione attuale',
            step2: '<b>Modifica</b> il razzo: motore, alette, paracadute…',
            step3: '<b>Confronta</b> qui apogei, velocità e traiettorie',
            pinCurrent: 'Fissa la simulazione attuale',
            backToDesign: 'Torna alla progettazione'
        },
        propellantMass: 'Propellente',
        addMass: 'Aggiungi una massa',
        removeMass: 'Rimuovi la massa',
        stability: 'Stabilità',
        flight: 'Volo',
        disclaimer: 'Volo verticale senza vento, stabilità con le equazioni di Barrowman. I risultati sono stime: verifica il tuo razzo con uno strumento dedicato prima del volo.',
        tabs: {
            structure: 'Struttura',
            motor: 'Motore',
            flight: 'Volo'
        },
        sections: {
            noseCone: 'Ogiva',
            bodyTube: 'Tubo',
            fins: 'Alette',
            masses: 'Altre masse',
            motor: 'Motore',
            motorMount: 'Dimensioni del motore',
            launch: 'Lancio',
            recovery: 'Recupero'
        },
        legend: {
            cg: 'Baricentro',
            cp: 'Centro di pressione',
            motor: 'Motore',
            masses: 'Altre masse',
            hint: 'Clicca su un pezzo per modificarlo',
            liftoff: 'Decollo',
            burnout: 'Spegnimento'
        },
        mass: {
            eyebrow: 'Struttura',
            title: 'Masse',
            noseCone: 'Ogiva',
            bodyTube: 'Tubo',
            fins: 'Alette',
            masses: 'Altre masse',
            motorDry: 'Motore (a vuoto)',
            propellant: 'Propellente',
            withoutMotor: 'Senza motore'
        },
        motor: {
            totalImpulse: 'Impulso totale',
            averageThrust: 'Spinta media',
            burnTime: 'Durata di combustione'
        },
        shapes: {
            OGIVE: 'Ogiva tangente',
            CONICAL: 'Conica',
            PARABOLIC: 'Parabolica'
        },
        finCrossSections: {
            SQUARE: 'Squadrato',
            ROUNDED: 'Arrotondato',
            AIRFOIL: 'Aerodinamico'
        },
        fields: {
            shape: 'Forma',
            length: 'Lunghezza',
            diameter: 'Diametro',
            massInGram: 'Massa',
            count: 'Numero di alette',
            rootChord: 'Corda alla radice',
            tipChord: 'Corda all\'estremità',
            span: 'Apertura',
            sweepLength: 'Freccia',
            distanceFromAftEnd: 'Distanza dalla coda',
            thickness: 'Spessore',
            crossSection: 'Profilo',
            dryMassInGram: 'Massa a vuoto',
            railLengthInMeter: 'Lunghezza rampa',
            launchAltitudeInMeter: 'Altitudine del sito',
            dragCoefficient: 'Coefficiente di resistenza',
            parachuteDiameter: 'Diametro paracadute',
            parachuteDragCoefficient: 'Cd paracadute',
            ejectionDelayInSecond: 'Ritardo di espulsione',
            deploymentEvent: 'Apertura del paracadute',
            name: 'Nome',
            position: 'Posizione'
        },
        deployment: {
            BURNOUT: 'Ritardo motore',
            APOGEE: 'Elettronica (dopo l\'apogeo)'
        },
        hints: {
            sweepLength: 'Tra i bordi d\'attacco di radice ed estremità',
            finsMass: 'Tutte le alette',
            finThickness: 'Vuoto: resistenza delle alette ad alta velocità non calcolata',
            dryMass: 'Involucro, ugello, chiusure',
            dragCoefficient: 'Di solito da 0,4 a 0,6',
            parachuteDiameter: 'Vuoto: nessun paracadute',
            ejectionDelay: 'Dopo lo spegnimento, vuoto: all\'apogeo',
            ejectionDelayApogee: 'Dopo l\'apogeo, vuoto: all\'apogeo',
            position: 'Posizione del centro di ogni massa, dalla punta.'
        },
        results: {
            stabilityMargin: 'Margine di stabilità',
            burnoutStabilityMargin: 'Margine allo spegnimento',
            cp: 'Centro di pressione (dalla punta)',
            liftoffCg: 'Baricentro al decollo',
            burnoutCg: 'Baricentro allo spegnimento',
            liftoffMass: 'Massa al decollo',
            burnoutMass: 'Massa allo spegnimento',
            apogee: 'Apogeo',
            maxVelocity: 'Velocità massima',
            railExitVelocity: 'Velocità di uscita dalla rampa',
            groundHitVelocity: 'Velocità di atterraggio',
            maxAcceleration: 'Accelerazione massima',
            burnoutAltitude: 'Altitudine allo spegnimento',
            optimalEjectionDelay: 'Ritardo di espulsione ottimale',
            deploymentAltitude: 'Altitudine di apertura',
            flightTime: 'Durata del volo'
        },
        status: {
            UNSTABLE: 'Instabile',
            STABLE: 'Stabile',
            OVERSTABLE: 'Troppo stabile'
        },
        warnings: {
            UNSTABLE: 'Il razzo è instabile: il margine di stabilità deve essere di almeno 1 calibro. Usa alette più grandi o aggiungi massa nell\'ogiva.',
            OVERSTABLE: 'Il razzo è troppo stabile (margine oltre 3 calibri): si orienterà controvento.',
            NO_LIFTOFF: 'La spinta del motore è troppo bassa per far decollare il razzo.',
            LOW_RAIL_EXIT_VELOCITY: 'La velocità di uscita dalla rampa è inferiore a 15 m/s: usa una rampa più lunga o un motore più potente.',
            NO_PARACHUTE: 'Nessun paracadute: il razzo cade liberamente.',
            DEPLOYMENT_AFTER_LANDING: 'Il ritardo di espulsione è troppo lungo: il razzo atterra prima dell\'apertura del paracadute.',
            HIGH_DEPLOYMENT_VELOCITY: 'Il paracadute si apre oltre 20 m/s: imposta il ritardo di espulsione sul valore ottimale.',
            HIGH_LANDING_VELOCITY: 'La velocità di atterraggio supera 7 m/s: usa un paracadute più grande.',
            TRANSONIC: 'Il razzo supera Mach 0,8: l\'aumento della resistenza vicino a Mach 1 è stimato, i risultati sono meno precisi.',
            SUPERSONIC: 'Il razzo supera Mach 1: la stabilità calcolata è valida solo in regime subsonico e le alette devono resistere al flutter. Verifica il razzo con uno strumento dedicato.'
        },
        list: {
            title: 'I miei razzi',
            empty: 'Nessun razzo salvato',
            open: 'Apri',
            loadFailed: 'Impossibile recuperare l\'elenco dei razzi',
            deleteFailed: 'Eliminazione non riuscita'
        },
        chart: {
            time: 'Tempo (s)',
            altitude: 'Altitudine',
            velocity: 'Velocità'
        }
    },
    validation: {
        required: 'Campo obbligatorio',
        notNumber: 'Il valore non è un numero',
        notInteger: 'Il valore non è un intero',
        greaterThan: 'Il valore deve essere > {min}',
        greaterOrEqual: 'Il valore deve essere >= {min}',
        range: 'Il valore deve essere compreso in [{min};{max}]',
        maxSize: 'Massimo {max} caratteri',
        emailRequired: 'L\'e-mail è obbligatoria',
        emailInvalid: 'L\'e-mail deve essere valida',
        passwordLength: 'La password deve avere tra 8 e 30 caratteri',
        passwordNumber: 'Almeno un numero',
        passwordLowercase: 'Almeno una lettera minuscola',
        passwordUppercase: 'Almeno una lettera maiuscola',
        passwordSpecial: 'Almeno un carattere speciale',
        passwordWhitespace: 'Nessuno spazio'
    }
}
