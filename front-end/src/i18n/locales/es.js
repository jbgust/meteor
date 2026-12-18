export default {
    common: {
        close: 'Cerrar',
        save: 'Guardar',
        cancel: 'Cancelar',
        reset: 'Restablecer',
        delete: 'Eliminar',
        edit: 'Editar',
        yes: 'Sí',
        no: 'No',
        help: 'Ayuda',
        export: 'Exportar',
        actions: 'Acciones',
        name: 'Nombre',
        description: 'Descripción',
        signIn: 'Iniciar sesión',
        signUp: 'Registrarse',
        signOut: 'Cerrar sesión',
        contact: 'Contacto',
        areYouSure: '¿Estás seguro?',
        newBadge: 'nuevo',
        comingSoon: 'Próximamente',
        deleteTitle: '¿Eliminar "{name}"?'
    },
    language: {
        label: 'Idioma'
    },
    nav: {
        home: 'Inicio',
        homeAria: 'Inicio de Meteor',
        motorDesign: 'Diseño de motor',
        demo: 'Demo',
        learn: 'Aprender cohetería',
        subtitle: 'Diseño de motores cohete de propelente sólido',
        rocketDesign: 'Diseño de cohete'
    },
    footer: {
        tagline: 'Meteor · diseño gratuito de motores cohete de propelente sólido, impulsado por {jsrm}',
        openSource: 'Código abierto'
    },
    session: {
        expiredTitle: 'Sesión caducada',
        expiredText: 'Para seguir usando METEOR, inicia sesión.'
    },
    userDataExport: {
        action: 'Exportar mis datos',
        hint: 'Descargar mis propergoles, motores y cohetes en un archivo JSON',
        error: 'La exportación ha fallado. Inténtalo de nuevo o escríbenos a meteor{\'@\'}open-sky.fr.',
        skipped: 'No se ha podido exportar {value} elemento(s): escríbenos a meteor{\'@\'}open-sky.fr para recuperarlos.'
    },
    migration: {
        title: 'METEOR se muda',
        text: 'La nueva versión de METEOR está disponible en {link}. Funciona sin cuenta: tus propergoles, motores y cohetes se guardan en tu navegador.',
        loggedHint: 'Para conservar tus datos, expórtalos aquí y luego importa el archivo en la página Copia de seguridad de la nueva versión.',
        anonymousHint: '¿Tienes una cuenta? Inicia sesión para exportar tus datos e importarlos en la nueva versión.',
        open: 'Ir a la nueva versión',
        importIntoNewVersion: 'Importar en la nueva versión',
        procedureTitle: 'Cómo migrar tus datos',
        step1: 'Exporta tus datos: se descarga un archivo JSON con tus propergoles, motores y cohetes.',
        step2: 'Abre la página Copia de seguridad de la nueva versión: {link}',
        step3: 'Importa allí el archivo descargado: tus datos se guardan en tu navegador.',
        dontShowAgain: 'No volver a mostrar',
        close: 'Cerrar'
    },
    home: {
        chip: 'Gratis · Código abierto · Basado en JSRM',
        title: 'Diseña tu {highlight}',
        titleHighlight: 'motor cohete de propelente sólido',
        subtitle: 'Meteor es una aplicación moderna y gratuita que te ayuda a diseñar tu motor: elige un propelente y un grano, obtén el empuje, la presión y la tobera óptima en segundos.',
        tryIt: '¡Pruébalo!',
        viewDemo: 'Ver la demo',
        signup: '¿Aún no tienes cuenta? {link} para guardar tus motores y propelentes.',
        signupLink: 'Regístrate en METEOR',
        grainCaption: 'Grano finocyl · simulación de combustión',
        stats: {
            grains: 'configuraciones de grano',
            any: 'Cualquier',
            anyLabel: 'propelente sólido',
            free: 'gratis, sin anuncios'
        },
        revival: {
            eyebrow: 'Buenas noticias',
            title: 'Salvado por la IA: ¡Meteor sigue volando!',
            text: 'Meteor iba a cerrar a finales de 2026. Gracias a la IA, el proyecto se ha salvado: su mantenimiento y desarrollo se realizan ahora con la ayuda de la IA, así que Meteor seguirá ayudándote a diseñar tus motores.',
            access: 'Las <b>condiciones de acceso</b> a la aplicación van a cambiar. Pronto publicaremos más detalles aquí.'
        },
        why: '¿Por qué usarlo?',
        whyTitle: 'Todo lo que necesitas para diseñar tu motor',
        features: {
            free: { title: 'Gratis', text: 'Es gratis, ¿por qué elegir una solución de pago?' },
            reliable: { title: 'Resultados fiables', text: 'Meteor usa el mismo modelo de cálculo que el famoso <a href="https://www.nakka-rocketry.net/softw.html#SRM" target="_blank">archivo Excel SRM</a>' },
            propellant: { title: 'Cualquier propelente', text: 'Compatible con cualquier propelente sólido' },
            grains: { title: 'Varias configuraciones de grano', text: 'C slot, end burner, finocyl, cilindro hueco, moon burner, rod and tube, estrella' },
            easy: { title: 'Fácil de usar', text: 'Rellena el formulario, envíalo y lee la curva de empuje.' },
            save: { title: 'Guarda tu trabajo', text: 'Conserva tus motores y propelentes personalizados en tu cuenta.' },
            nozzle: { title: 'Tobera óptima', text: 'Por defecto, Meteor calcula la mejor relación de expansión de la tobera' },
            advanced: { title: 'Configuración avanzada', text: 'Ajusta el modelo de cálculo con una configuración avanzada' },
            dimensioning: { title: 'Dimensionado de la tobera', text: 'Obtén las longitudes del convergente y del divergente de tu tobera.' }
        },
        rocket: {
            eyebrow: 'Nuevo módulo',
            title: 'Diseño de cohetes',
            text: 'Construye el cohete alrededor de tu motor: ojiva, tubo, aletas y masas. Meteor comprueba su estabilidad y simula su vuelo con la curva de empuje del motor que has diseñado.',
            points: {
                stability: 'Estabilidad: centro de presión (Barrowman), centro de gravedad y margen de estabilidad al despegue y al final de la combustión',
                flight: 'Simulación del vuelo: apogeo, velocidad máxima, velocidad de salida de la rampa, apertura del paracaídas y velocidad de aterrizaje',
                motor: 'Usa la curva de empuje y la masa de propelente de tu motor Meteor',
                qualified: 'Resultados comparados con OpenRocket: apogeo con menos del 1 % de diferencia'
            },
            viewDemo: 'Ver la demo',
            caption: 'Horizon · motor Meteor V3 F54'
        },
        roadmap: 'Hoja de ruta',
        nextFeatures: 'Próximas funciones',
        roadmapItems: {
            erosive: 'Asistente de diseño para la combustión erosiva',
            compare: 'Comparación de varias configuraciones de motor en un mismo gráfico',
            optimization: 'Optimización automática de la configuración (ej.: encontrar el mejor diámetro del canal)'
        },
        requestFeature: 'Proponer una función',
        about: {
            eyebrow: 'Acerca de JSRM',
            title: 'Java Solid Rocket Motor',
            library: 'Meteor usa la <a href="https://github.com/jbgust/jsrm" target="_blank">biblioteca JSRM</a> como modelo de cálculo.',
            anyPropellant: 'Funciona con cualquier propelente sólido',
            manyGrains: 'Admite muchas configuraciones de grano',
            nakka: 'JSRM es la implementación en Java del archivo Excel SRM creado por <a href="https://www.nakka-rocketry.net/author.html" target="_blank">Richard Nakka</a>.'
        }
    },
    news: {
        releaseNotes: 'Notas de la versión',
        whatsNew: '¡Novedades!'
    },
    learn: {
        eyebrow: 'Recursos',
        title: 'Aprender cohetería',
        subtitle: 'Vídeos, artículos y experimentos de la comunidad de cohetería amateur.',
        explore: 'Explorar',
        youtube: 'Youtube',
        rocketeerTitle: 'The Rocketeer',
        rocketeerText: '🚀 ¡Bienvenido a The Rocketeer! 🚀<br/>Soy Chuck, un aficionado apasionado y coheterista Tripoli de nivel 2 al que le encanta diseñar, construir y lanzar cohetes. En este canal encontrarás proyectos de cohetes caseros, incluidos diseños propios como mi última creación, el Avenger, tutoriales, experimentos y emocionantes vídeos de lanzamientos.',
        nakkaTitle: 'Richard Nakka\'s Experimental Rocketry',
        nakkaText: '¡Este sitio está dedicado a la apasionante actividad de la cohetería experimental amateur!<br/>Mi objetivo con este sitio es compartir experiencias, ideas y detalles técnicos de la cohetería experimental amateur con personas de todo el mundo que tienen el mismo interés. También sueño con ayudar a inspirar a una futura generación de ingenieros y científicos que algún día nos llevarán a Marte y más allá...',
        openSkyTitle: 'Astromodélisme — Open-Sky',
        openSkyText: 'Cohetes, motores y electrónica de vuelo caseros (2016 – 2024).<br/>Dos programas de cohetes (Zephyr, Horizon), tres generaciones de motores de propelente sólido (ChoKno, METEOR, HPRM) probados en banco de empuje, electrónica de vuelo de fabricación propia, planos FreeCAD, simulaciones OpenRocket y un registro de 40 vuelos. El sitio está en francés.'
    },
    tool: {
        newMotor: 'Nuevo motor',
        duplicate: 'Duplicar el motor',
        openMotor: 'Abrir un motor',
        metric: 'MÉTRICO',
        imperial: 'IMPERIAL',
        documentation: 'Documentación',
        defaultUnitInfo: 'Por defecto usas unidades métricas. Puedes cambiarlas arriba.',
        unitChangeInfo: 'Cambiar de unidad <b>no convierte los valores</b> del formulario. Revisa tus valores, también en los <b>ajustes avanzados</b> y en tu <b>propelente personalizado</b>.',
        demoBanner: 'Motor de demostración, solo lectura',
        tryIt: '¡Pruébalo!',
        results: 'Resultados',
        motorPerformance: 'Rendimiento del motor',
        hidePerformance: 'Ocultar el rendimiento',
        showPerformance: 'Mostrar el rendimiento',
        restoreLast: 'Restaurar la configuración anterior',
        compareMotors: 'Comparar motores',
        compareTooltip: 'Comparar con el motor anterior',
        removeReference: 'Quitar la referencia',
        useAsReference: 'Usar como referencia',
        referenceTooltip: 'Usar este motor como referencia para todas las comparaciones, en lugar del motor del cálculo anterior.',
        simulation: 'Simulación',
        thrustCurve: 'Curva de empuje',
        propellantDeleted: 'Has eliminado el propelente de este motor, elige uno nuevo',
        motorNotFound: 'Este motor ya no existe',
        motorInvalid: 'Tu motor "{name}" no es válido',
        motorSaved: 'Motor guardado',
        saveFailed: '¡No se pudo guardar por un motivo desconocido! Contacta con el soporte.',
        duplicateName: 'Dos motores no pueden tener el mismo nombre, cámbialo antes de guardar el nuevo motor'
    },
    motor: {
        section: 'Motor',
        sectionPropellant: 'Propelente y cámara',
        name: 'Nombre del motor',
        propellant: 'Propelente:',
        managePropellant: 'Gestionar propelentes',
        chamberDiameter: 'Diámetro de la cámara de combustión',
        chamberLength: 'Longitud de la cámara de combustión',
        chamberLengthHint: 'Desde el mamparo hasta la garganta',
        throatDiameter: 'Diámetro de la garganta',
        nameExists: 'Ya existe un motor con este nombre, cámbialo.'
    },
    propellantNames: {
        KNSB_FINE: 'Sorbitol (KNSB - oxidante molido fino)',
        KNSB_COARSE: 'Sorbitol (KNSB - oxidante molido grueso)',
        KNSU: 'Sacarosa (KNSU)',
        KNDX: 'Dextrosa (KNDX)',
        KNER_COARSE: 'Eritritol (KNER - oxidante molido grueso)',
        KNMN_COARSE: 'Manitol (KNMN - oxidante molido grueso)',
        KNXY: 'Xilitol (KNXY)',
        KNFR: 'Fructosa (KNFR)',
        KNPSB: 'Nitrato+perclorato de potas. (KNPSB)'
    },
    grain: {
        section: 'Grano',
        configuration: 'Configuración del grano',
        howTo: '¿Cómo configurar el grano?',
        types: {
            C_SLOT: 'C slot',
            END_BURNER: 'End burner (combustión frontal)',
            FINOCYL: 'Finocyl',
            HOLLOW: 'Cilindro hueco',
            MOON_BURNER: 'Moon burner (canal excéntrico)',
            ROD_TUBE: 'Rod and tube (varilla y tubo)',
            STAR: 'Estrella'
        },
        surfaces: {
            exposed: 'Expuesta',
            inhibited: 'Inhibida'
        },
        coreDiameter: 'Diámetro del canal',
        outerDiameter: 'Diámetro exterior del grano',
        segmentLength: 'Longitud del segmento',
        numberOfSegments: 'Número de segmentos',
        coreSurface: 'Superficie del canal',
        outerSurface: 'Superficie exterior',
        endsSurface: 'Superficies de los extremos',
        core: 'Diámetro del canal',
        finWidth: 'Ancho de las aletas',
        finDiameter: 'Diámetro de las aletas',
        finCount: 'Número de aletas',
        innerDiameter: 'Diámetro interior',
        starDiameter: 'Diámetro de la estrella',
        branches: 'Número de puntas',
        holeDiameter: 'Diámetro del agujero',
        holeDepth: 'Profundidad del agujero',
        coreOffset: 'Desplazamiento del canal',
        slotWidth: 'Ancho de la ranura',
        slotDepth: 'Profundidad de la ranura',
        slotOffset: 'Desplazamiento de la ranura',
        rodDiameter: 'Diámetro de la varilla',
        tubeOuterDiameter: 'Diámetro exterior del tubo',
        tubeInnerDiameter: 'Diámetro interior del tubo'
    },
    preview: {
        crossSection: 'Sección transversal',
        crossSectionAria: 'Sección transversal: {grain}',
        sideCut: 'Corte longitudinal (lado tobera →)',
        sideAria: 'Corte longitudinal del grano end burner',
        play: 'Reproducir la animación de combustión',
        pause: 'Pausar la animación de combustión',
        webBurnt: 'Espesor quemado: {burnt} / {web} {unit} ({percent} %)',
        noExposedSurface: 'No hay superficie expuesta en la sección: nada que animar.',
        fillDimensions: 'Introduce las dimensiones del grano para ver su forma.',
        chamberLine: 'Línea discontinua: cámara de combustión',
        warnings: {
            coreTooLarge: 'El diámetro del canal debe ser menor que el diámetro exterior',
            finTooLarge: 'El diámetro de las aletas debe ser menor que el diámetro exterior',
            starTooLarge: 'El diámetro de la estrella debe ser menor que el diámetro exterior',
            holeTooLarge: 'El diámetro del agujero debe ser menor que el diámetro exterior',
            holeTooDeep: 'El agujero es más profundo que el segmento',
            coreOffsetTooLarge: 'El canal (diámetro + desplazamiento) sobrepasa el diámetro exterior',
            slotTooDeep: 'La ranura es más profunda que el diámetro exterior',
            tubeInnerTooLarge: 'El diámetro interior del tubo debe ser menor que su diámetro exterior',
            rodTooLarge: 'El diámetro de la varilla debe ser menor que el diámetro interior del tubo',
            grainTooLarge: 'El grano es más grande que la cámara de combustión'
        }
    },
    run: {
        advanced: 'Configuración avanzada',
        submit: 'Calcular',
        failed: 'El cálculo ha fallado',
        readDocumentation: 'Leer la documentación',
        inProgress: 'Cálculo en curso ...',
        unknownError: 'El cálculo ha fallado por un error desconocido',
        serverBusyTitle: 'Servidor ocupado',
        serverBusy: 'METEOR está muy ocupado: se están calculando muchos motores.',
        serverBusyDetail: 'Los granos estrella, finocyl, C-slot, moon burner y end burner se calculan uno tras otro para proteger el servidor, y la cola de espera está llena. Tu motor no es el problema: inténtalo de nuevo en unos instantes.',
        dimensionsError: 'La "longitud de la cámara de combustión" debe ser >= "longitud del segmento" por el "número de segmentos". Si no, el grano no cabrá en el motor. Aumenta la longitud de la cámara y/o reduce la longitud o el número de segmentos.'
    },
    advanced: {
        title: 'Ajustes avanzados',
        densityRatio: 'Relación de densidad del propelente:',
        nozzleErosion: 'Erosión de la tobera:',
        combustionEfficiency: 'Eficiencia de combustión:',
        ambientPressure: 'Presión ambiente:',
        erosiveThreshold: 'Umbral de relación de áreas para la combustión erosiva:',
        erosiveVelocity: 'Coeficiente de velocidad de la combustión erosiva:',
        nozzleEfficiency: 'Eficiencia de la tobera:',
        optimalNozzle: 'Tobera óptima',
        expansionRatio: 'Relación de expansión de la tobera:',
        discard: 'Descartar'
    },
    performance: {
        class: 'Clase',
        thrustTime: 'Tiempo de empuje',
        maxThrust: 'Empuje máx.',
        totalImpulse: 'Impulso total',
        specificImpulse: 'Impulso específico',
        maxPressure: 'Presión máx.',
        averagePressure: 'Presión media',
        exitSpeed: 'Velocidad de salida de la tobera',
        grainMass: 'Masa inicial del grano',
        before: 'Antes: {value}',
        portThroat: 'Tu relación canal/garganta es {ratio}, puede ser un problema',
        portThroatTip: 'Ampliar el canal es una buena forma de resolver este problema. Salvo en motores con relación L/D extrema, ninguna parte del canal debería ser menor que el diámetro de la garganta.',
        lowKn: 'KN bajo.',
        lowKnTip: 'El KN es la relación entre el área de combustión y el área de la garganta. Con un KN bajo el resultado es aproximado y el motor puede sufrir combustión inestable (chuffing). Para aumentarlo usa un canal más ancho y/o reduce el diámetro de la garganta.',
        optimalNozzle: 'Tobera óptima con una relación de expansión de {ratio}'
    },
    nozzle: {
        button: 'Diseño de tobera',
        title: 'Herramienta de diseño de tobera',
        formInvalid: 'El formulario debe ser válido para cerrar la ventana',
        convergenceAngle: 'Ángulo del convergente',
        divergenceAngle: 'Ángulo del divergente',
        convergenceLength: 'Longitud del convergente:',
        divergenceLength: 'Longitud del divergente:',
        exitDiameter: 'Diámetro de salida:',
        legend: 'Leyenda',
        close: 'cerrar'
    },
    rasp: {
        title: 'Exportación RASP',
        motorDiameter: 'Diámetro del motor:',
        motorLength: 'Longitud del motor:',
        motorWeight: 'Masa del motor:',
        delay: 'Retardo:',
        delayHint: 'Lista de retardos disponibles, separados por guiones. Si el motor tiene carga de eyección pero sin retardo usa "0", y si no tiene carga de eyección usa "P" (taponado).',
        invalidFormat: 'Formato no válido. {hint}',
        exportFailed: 'La exportación ha fallado por un error desconocido'
    },
    motors: {
        title: 'Motores cohete',
        run: 'Lanzar el cálculo',
        loadFailed: 'No se pudo obtener la lista de motores',
        deleteFailed: 'No se pudo eliminar'
    },
    propellants: {
        title: 'Propelentes',
        newPropellant: 'Nuevo propelente',
        deleteText: 'Si algunos motores usan este propelente, tendrás que elegir otro para usarlos. ¿Seguro que quieres eliminarlo?',
        loadFailed: 'No se pudo obtener la lista de propelentes',
        deleteFailed: 'No se pudo eliminar'
    },
    propellantEditor: {
        title: 'Propelente personalizado',
        unit: 'Unidad',
        metric: 'Métrico',
        imperial: 'Imperial',
        name: 'Nombre del propelente',
        specificHeatRatio: 'Relación de calores específicos',
        density: 'Densidad',
        molarMass: 'Masa molar',
        molarMassHint: 'Prueba con 45 si no conoces este valor',
        useComplexBurnRate: 'Usar coeficientes de combustión y exponentes de presión por intervalo',
        burnRateCoefficient: 'Coeficiente de velocidad de combustión',
        pressureExponent: 'Exponente de presión',
        burnRateHint: 'El valor es distinto entre SI e imperial',
        setChamberTemperature: 'Indicar la temperatura de la cámara',
        cstar: 'C*',
        chamberTemperature: 'Temperatura de la cámara',
        useK2ph: 'Usar la relación de calores específicos para flujo bifásico',
        k2phHint: 'Relación de calores específicos para flujo bifásico',
        nameExists: 'Ya existe un propelente con este nombre, cámbialo.',
        defaultName: 'Mi propelente',
        saveFailed: 'No se pudo guardar por un motivo desconocido. Contacta con el soporte.',
        duplicateName: 'Dos propelentes no pueden tener el mismo nombre, cámbialo antes de guardar',
        formInvalid: 'el formulario no es válido'
    },
    burnData: {
        title: 'Datos de combustión',
        fromPressure: 'Desde la presión (incluida):',
        toPressure: 'Hasta la presión (excluida):',
        burnRateCoefficient: 'Coeficiente de velocidad de combustión:',
        pressureExponent: 'Exponente de presión:',
        toGreaterThanFrom: 'La presión final debe ser mayor que la presión inicial',
        infoNoOverlap: 'Los intervalos de presión no deben solaparse.',
        infoNotCovered: 'Si la cámara de combustión alcanza una presión no cubierta por tus datos, el cálculo fallará.',
        infoBounds: 'Indica límites de presión que abarquen todo el intervalo alcanzado por tu motor.',
        invalid: 'Tus datos de combustión no deben estar vacíos ni contener valores incorrectos.',
        noData: 'Sin datos de combustión',
        add: 'añadir',
        range: 'de {from} a {to} {unit}',
        pressure: 'Presión',
        coefficient: 'Coef. de combustión',
        exponent: 'Exp. de presión'
    },
    chart: {
        burnTime: 'Tiempo de combustión (s)',
        kn: 'KN',
        pressure: 'Presión en cámara',
        massFlowRate: 'Caudal másico',
        grainMass: 'Masa del grano',
        thrust: 'Empuje',
        previous: '{name} (anterior)',
        loading: 'Cargando el resultado...',
        exportChart: 'Exportar el gráfico'
    },
    help: {
        eyebrow: 'Documentación',
        close: 'Cerrar',
        title: 'Manual de Meteor',
        contents: 'Contenido',
        sections: {
            start: 'Primeros pasos',
            propellant: 'Propelentes',
            grains: 'Configuraciones de grano',
            results: 'Resultados',
            nozzle: 'Tobera',
            advanced: 'Configuración avanzada',
            save: 'Guardar, abrir y unidades',
            rasp: 'Exportación RASP y OpenRocket'
        },
        start: {
            intro: 'Meteor calcula el rendimiento de un motor cohete de propelente sólido a partir de su propelente, su grano y la garganta de su tobera, con el modelo del archivo Excel SRM de Richard Nakka (biblioteca JSRM).',
            steps: {
                propellant: 'Elige un <b>propelente</b>: uno incluido o tu propio propelente personalizado.',
                chamber: 'Introduce el diámetro y la longitud de la <b>cámara de combustión</b> (desde el fondo hasta la garganta) y el <b>diámetro de la garganta</b> de la tobera.',
                grain: 'Elige la <b>configuración del grano</b> y sus dimensiones: la vista previa dibuja el grano mientras escribes.',
                compute: 'Haz clic en <b>Calcular</b> para calcular el motor.',
                results: 'Lee los <b>resultados</b>: clase del motor, curva de empuje, presión, avisos y dimensiones de la tobera.',
                save: '<b>Guarda</b> el motor en tu cuenta, compáralo con el anterior o expórtalo en formato RASP.'
            },
            rocket: 'Una vez calculado el motor, la pantalla Diseño de cohete usa su curva de empuje y su masa de propelente para comprobar la estabilidad del cohete y simular su vuelo.'
        },
        propellant: {
            builtIn: 'Propelentes incluidos, con los datos de velocidad de combustión de Richard Nakka:',
            customTitle: 'Propelentes personalizados',
            custom: 'Con Gestionar propelentes, crea tu propio propelente: densidad, relación de calores específicos, masa molar (prueba 45 si no la conoces), temperatura de cámara o C*, coeficiente de velocidad de combustión y exponente de presión. Se guardan en tu cuenta.',
            burnRate: 'Cuando la ley de velocidad de combustión cambia con la presión, usa la velocidad de combustión compleja: un coeficiente y un exponente de presión por intervalo de presión. Los intervalos no deben solaparse y deben cubrir todas las presiones alcanzadas en la cámara; si no, el cálculo falla. El coeficiente de velocidad de combustión no es el mismo en unidades SI e imperiales.'
        },
        grains: {
            intro: 'El grano está formado por uno o varios segmentos de la misma forma, colocados en la cámara de combustión. Su longitud total no debe superar la longitud de la cámara.',
            motorAlt: 'Motor: cámara de combustión, segmentos del grano y tobera',
            preview: 'La vista previa dibuja la sección del grano mientras rellenas el formulario, y su animación muestra cómo se quema el grano.',
            surfacesTitle: 'Superficies de combustión',
            surfaces: 'Una superficie «Expuesta» se quema. Una superficie «Inhibida» (cubierta con un inhibidor o pegada a la cámara) no se quema.',
            outerSurface: 'Superficie exterior',
            endSurface: 'Superficies de los extremos',
            coreSurface: 'Superficie del canal'
        },
        grainTexts: {
            hollow: 'Cilindro con un canal central (grano BATES cuando los extremos están expuestos): el grano más sencillo de colar, con un empuje bastante neutro.',
            finocyl: 'Canal rodeado de aletas (ranuras): las aletas aumentan la superficie de combustión en el encendido y dan un fuerte empuje inicial.',
            star: 'Canal en forma de estrella: diámetros exterior e interior, diámetro de la estrella (puntas de los brazos) y número de brazos. La superficie de combustión se mantiene casi constante.',
            moonburner: 'Cilindro hueco con el canal desplazado respecto al eje: un empuje largo y decreciente, usado a menudo en motores de crucero.',
            rodTube: 'Un tubo y una varilla colocada en su centro se queman a la vez: la superficie de combustión se mantiene casi constante.',
            cSlot: 'Grano con una ranura longitudinal, con o sin canal central: la ranura aumenta la superficie de combustión inicial.',
            endburner: 'El grano se quema desde su extremo trasero, como un cigarrillo: un empuje bajo durante mucho tiempo. Se puede perforar un agujero en el extremo para aumentar el empuje inicial.'
        },
        results: {
            intro: 'Después del cálculo, Meteor muestra el rendimiento del motor:',
            items: {
                class: 'Letra de la clase de impulso total seguida del empuje medio en newtons, por ejemplo H190.',
                totalImpulse: 'Integral del empuje durante el tiempo de combustión.',
                specificImpulse: 'Impulso total dividido por el peso del propelente: el rendimiento del propelente y de la tobera.',
                thrust: 'Empuje más alto de la curva.',
                pressure: 'Presión máxima en la cámara: comprueba que el tubo y los cierres la soportan con un margen de seguridad.',
                exitSpeed: 'Velocidad de los gases a la salida de la tobera, en Mach.',
                grainMass: 'Masa de propelente en el encendido.'
            },
            charts: 'El gráfico muestra el empuje, la presión de cámara, el KN, el caudal másico y la masa del grano en función del tiempo. Puedes exportar el gráfico.',
            compare: 'Cada cálculo se compara con el anterior: los valores anteriores se muestran junto a los nuevos y en el gráfico. Usa un motor como referencia para comparar con él todos los cálculos siguientes.',
            warningsTitle: 'Avisos',
            portThroatTitle: 'Relación canal/garganta.'
        },
        nozzle: {
            optimal: 'Por defecto, Meteor calcula la relación de expansión óptima de la tobera para la presión ambiente, y el diámetro de salida de la tobera. Puedes introducir tu propia relación de expansión en la configuración avanzada.',
            tool: 'La herramienta Diseño de tobera da las longitudes del convergente y del divergente a partir de sus ángulos.'
        },
        advanced: {
            intro: 'La configuración avanzada ajusta el modelo de cálculo. Mantén los valores por defecto si no los conoces.',
            setting: 'Parámetro',
            defaultValue: 'Por defecto',
            description: 'Descripción',
            items: {
                densityRatio: 'Relación entre la densidad real del grano y la densidad ideal del propelente (burbujas de aire, calidad del colado).',
                combustionEfficiency: 'Parte de la energía teórica realmente liberada por la combustión.',
                nozzleEfficiency: 'Pérdidas de la tobera: divergencia, rozamiento, flujo bifásico.',
                nozzleErosion: 'Aumento del diámetro de la garganta durante la combustión.',
                ambientPressure: 'Presión alrededor de la salida de la tobera: 0,101 MPa al nivel del mar.',
                erosiveThreshold: 'Relación de áreas canal/garganta por debajo de la cual se calcula la combustión erosiva.',
                erosiveVelocity: 'Intensidad de la combustión erosiva, 0 para ignorarla.',
                optimalNozzle: 'Calcula la relación de expansión óptima. Desmárcalo para introducir tu propia relación de expansión.'
            }
        },
        save: {
            account: 'Regístrate para guardar tus motores y tus propelentes personalizados en tu cuenta y abrirlos desde cualquier ordenador.',
            actions: 'La barra de herramientas crea un motor nuevo, duplica, abre y guarda el motor actual. Restaurar la configuración anterior recupera el motor de tu cálculo anterior.',
            units: 'Elige las unidades MÉTRICO o IMPERIAL encima del formulario. Cambiar de unidad <b>no convierte los valores</b> ya introducidos: compruébalos, también en la configuración avanzada y en tus propelentes personalizados.'
        },
        rasp: {
            intro: 'La exportación RASP guarda la curva de empuje del motor en un archivo .eng, usado por otras aplicaciones como <a href="https://openrocket.info/" target="_blank">OpenRocket</a>, un simulador de cohetes gratuito.',
            fields: 'Introduce el diámetro, la longitud y el peso total del motor (tubo y propelente) y los retardos disponibles: guiones entre los retardos, 0 para una carga de eyección sin retardo, P para un motor sin carga.',
            import: 'En OpenRocket, añade la carpeta del archivo .eng a las curvas de empuje personalizadas en las preferencias: el motor aparece entonces en la lista de motores.',
            format: 'Más información sobre el formato RASP:'
        }
    },
    rocketHelp: {
        title: 'Manual del diseño de cohetes',
        sections: {
            start: 'Primeros pasos',
            conventions: 'Convenciones',
            structure: 'Estructura',
            motor: 'Motor',
            flight: 'Vuelo',
            results: 'Resultados',
            model: 'Modelo y límites'
        },
        start: {
            intro: 'El diseño de cohetes construye un cohete de una etapa alrededor del motor calculado en Diseño de motor, comprueba su estabilidad y simula su vuelo.',
            steps: {
                motor: 'Calcula un <b>motor</b> en Diseño de motor, o abre un cohete guardado.',
                structure: 'Describe la <b>estructura</b>: ojiva, tubo y aletas, con su masa.',
                masses: 'Añade las <b>otras masas</b> (paracaídas, electrónica, carga útil) en su posición.',
                flight: 'Ajusta el <b>vuelo</b>: rampa de lanzamiento, coeficiente de arrastre, paracaídas y su apertura.',
                results: 'Los <b>resultados</b> se calculan automáticamente tras cada cambio: estabilidad, apogeo, velocidades y avisos.',
                save: '<b>Guarda</b> el cohete en tu cuenta para abrirlo más tarde.'
            }
        },
        conventions: {
            units: 'Las longitudes están en milímetros y las masas en gramos, excepto la longitud de la rampa y la altitud del sitio, en metros.',
            positions: 'Las posiciones se miden desde la punta de la ojiva. Las masas se colocan en su centro de gravedad.',
            motor: 'La parte trasera del motor está al ras de la parte trasera del tubo.',
            diameter: 'El diámetro exterior del tubo es el diámetro de referencia del cohete: el margen de estabilidad se da en calibres de este diámetro. El diámetro del motor puede ser igual (cohete de diámetro mínimo).'
        },
        structure: {
            noseCone: 'Ojiva tangente, cónica o parabólica, con su longitud y su masa. Su centro de gravedad se calcula como el de una cáscara delgada.',
            bodyTube: 'Longitud, diámetro exterior y masa del tubo. Su centro de gravedad está en la mitad del tubo. Si el cohete tiene varios tubos, introduce su longitud total con masa nula, y añade la masa de cada tubo como otra masa en su propio centro de gravedad.',
            fins: 'Aletas trapezoidales, de 3 a 8. La masa es la del conjunto de aletas.',
            noseSide: 'ojiva',
            masses: 'Paracaídas, electrónica, acoples, carga útil: introduce cada masa en la posición de su centro de gravedad. Se dibujan en el cohete y desplazan su centro de gravedad.'
        },
        motor: {
            curve: 'La curva de empuje y la masa de propelente vienen de Diseño de motor: usa el motor de tu último cálculo o edita el motor guardado del cohete.',
            dimensions: 'Introduce la longitud, el diámetro y la masa en vacío del motor (tubo, tobera, cierres): Diseño de motor no los calcula.'
        },
        flight: {
            railLengthInMeter: 'Longitud de la rampa o varilla de lanzamiento: el cohete va guiado hasta que la abandona.',
            launchAltitudeInMeter: 'Altitud del sitio de lanzamiento, para la densidad del aire (atmósfera estándar ISA).',
            dragCoefficient: 'Coeficiente de arrastre del cohete a baja velocidad (Mach 0,3). Normalmente de 0,4 a 0,6: OpenRocket lo da para tu cohete. Por encima, su variación con el Mach se añade automáticamente.',
            parachuteDiameter: 'Vacío si no hay paracaídas.',
            parachuteDragCoefficient: 'Alrededor de 0,8 para un paracaídas redondo.',
            ejectionDelayInSecond: 'Retardo antes de la apertura del paracaídas. Vacío: apertura en el apogeo.',
            burnout: 'retardo pirotécnico del motor, el retardo empieza al final de la combustión.',
            apogee: 'altímetro, el retardo empieza en el apogeo.'
        },
        results: {
            stabilityMargin: 'Distancia entre el centro de gravedad y el centro de presión, en calibres. Entre 1 y 3 calibres el cohete es estable, por debajo de 1 es inestable, por encima de 3 es sobreestable y se orienta contra el viento. También se da el margen al final de la combustión.',
            cp: 'Centro de presión, calculado con las ecuaciones de Barrowman (ojiva y aletas).',
            liftoffCg: 'Centro de gravedad con el motor lleno. Avanza durante la combustión.',
            apogee: 'Altitud más alta sobre el sitio de lanzamiento, y el tiempo para alcanzarla.',
            maxVelocity: 'Velocidad y número de Mach más altos. Por encima de Mach 0,8 el aumento del arrastre se estima: los resultados son menos precisos.',
            railExitVelocity: 'Velocidad al salir de la rampa: al menos 15 m/s para un vuelo estable.',
            optimalEjectionDelay: 'Retardo entre el final de la combustión y el apogeo: el mejor retardo del motor. El paracaídas debería abrirse por debajo de 20 m/s.',
            groundHitVelocity: 'Velocidad de descenso con paracaídas: 7 m/s como máximo.',
            warnings: 'Los avisos explican qué cambiar cuando un valor sale de estos límites.'
        },
        model: {
            stability: 'Estabilidad: ecuaciones de Barrowman para la ojiva y las aletas (el tubo no genera sustentación), con ángulo de ataque nulo.',
            flight: 'Vuelo: simulación vertical con un grado de libertad, integración Runge-Kutta 4, atmósfera estándar ISA, masa de propelente consumida en proporción al impulso.',
            drag: 'Arrastre: el coeficiente de arrastre introducido hasta Mach 0,3, y después su variación con el Mach calculada como en OpenRocket: arrastre de onda de la ojiva, arrastre de base, arrastre de presión de las aletas (espesor y perfil) y disminución de la fricción.',
            limits: 'No se simulan: viento, ángulo de ataque, orientación del cohete, estabilidad supersónica. Comprueba tu cohete con una herramienta específica antes de volar.',
            qualificationTitle: 'Comparación con OpenRocket',
            qualification: 'Los algoritmos se comprueban frente a una simulación de OpenRocket del cohete Horizon con el motor METEOR V3 F54 (el cohete de la demo): los resultados difieren en pocos puntos porcentuales.',
            descent: 'Antes de la apertura, OpenRocket simula el cohete cayendo con un ángulo de ataque, lo que lo frena: la velocidad en la apertura calculada por Meteor es algo mayor (20,6 m/s frente a 19,3 m/s).'
        }
    },
    auth: {
        email: 'Correo electrónico',
        password: 'Contraseña',
        confirmPassword: 'Confirmar la contraseña',
        signinTitle: 'Iniciar sesión en METEOR',
        createAccountLink: 'Crear una cuenta',
        forgotPassword: '¿Olvidaste tu contraseña?',
        authenticationFailed: 'Error de autenticación',
        tooManyRequests: 'Demasiados intentos, espera unos minutos antes de volver a intentarlo.',
        signupTitle: 'Crear una cuenta',
        createAccount: 'Crear la cuenta',
        activationSent: 'Se ha enviado un enlace de activación a tu dirección. Revisa también la carpeta de spam.',
        resetTitle: 'Restablecer la contraseña',
        resetSent: 'Si existe una cuenta con esta dirección, se le ha enviado un enlace para restablecer la contraseña. Revisa también la carpeta de spam.',
        resetFailed: 'No se pudo enviar el enlace, comprueba tu correo electrónico. Si el problema persiste, contáctanos.',
        accountValidated: 'Tu cuenta ha sido validada',
        tokenNotFound: 'Enlace no encontrado',
        passwordChanged: 'Tu contraseña ha sido cambiada',
        newLinkSent: 'Se ha enviado un nuevo enlace de activación a tu dirección. Revisa también la carpeta de spam.',
        newLinkFailed: 'No se pudo enviar un nuevo enlace de activación. Si el problema persiste, contáctanos.',
        newLinkButton: 'Haz clic aquí para recibir un nuevo enlace',
        changePassword: 'Cambiar la contraseña',
        passwordMismatch: 'Las contraseñas no coinciden'
    },
    rocket: {
        demoBanner: 'Cohete de demostración, solo lectura: el diseño de cohetes estará disponible próximamente.',
        emptyTitle: 'Diseña tu cohete',
        emptyText: 'Empieza por un cohete o un motor: la simulación del vuelo usa la curva de empuje y la masa de propelente del motor.',
        emptyRocket: 'Un cohete',
        emptyMotor: 'Un motor',
        createRocket: 'Crear un cohete',
        openRocket: 'Abrir un cohete',
        newRocket: 'Nuevo cohete',
        saveAs: 'Guardar como',
        untitled: 'Nuevo cohete',
        unsaved: 'sin guardar',
        saved: 'Cohete guardado',
        saveFailed: 'No se pudo guardar, inténtalo de nuevo',
        editMotor: 'Editar el motor',
        goToMotorDesign: 'Diseñar un motor',
        noMotorName: 'Motor sin nombre',
        motorMissing: 'Sin curva de empuje: elige uno de tus motores guardados, usa el motor de tu último cálculo o diseña un motor.',
        useLastMotor: 'Usar el último motor calculado ({name})',
        chooseMotor: 'Elegir un motor guardado',
        motorList: {
            title: 'Mis motores',
            empty: 'Ningún motor guardado: guarda primero un motor en Diseño de motor.',
            select: 'Usar este motor',
            computeFailed: 'El cálculo del motor {name} ha fallado'
        },
        thrustCurve: {
            choose: 'Motor comercial',
            title: 'Motores comerciales (thrustcurve.org)',
            name: 'Nombre',
            nameHint: 'Nombre exacto: H128 o H128W',
            impulseClass: 'Clase',
            manufacturer: 'Fabricante',
            size: 'Dimensiones',
            search: 'Buscar',
            availableOnly: 'Solo motores a la venta',
            start: 'Elija una clase, un diámetro o un fabricante y luego busque',
            empty: 'Ningún motor encontrado',
            truncated: 'Primeros {value} motores de {max}: afine la búsqueda',
            unavailable: 'No se puede acceder a thrustcurve.org, inténtelo más tarde',
            downloadFailed: 'No se pudo descargar la curva de empuje de {name}',
            attribution: 'Datos de motores comerciales (la base usada por OpenRocket) proporcionados por'
        },
        eng: {
            import: 'Importar un archivo .eng',
            chooseTitle: 'Motores del archivo',
            imported: 'Motor {name} importado',
            invalid: '{name} no es un archivo .eng válido: {detail}'
        },
        motorMenu: {
            change: 'Cambiar de motor',
            choose: 'Elegir un motor',
            saved: 'Mis motores guardados',
            savedHint: 'Diseñados en Diseño de motor',
            catalog: 'Motor comercial',
            catalogHint: 'Catálogo thrustcurve.org: Aerotech, Cesaroni, Klima…',
            eng: 'Importar un archivo .eng',
            engHint: 'Formato RASP, exportado por OpenRocket o thrustcurve.org',
            last: 'Último motor calculado',
            design: 'Diseñar un motor',
            designHint: 'Abre Diseño de motor'
        },
        views: {
            design: 'Diseño',
            comparison: 'Comparación'
        },
        comparison: {
            title: 'Comparar simulaciones',
            add: 'Fijar para comparar',
            addHint: 'Fijar esta simulación para compararla con las siguientes',
            full: '{max} simulaciones como máximo: elimine una para añadir otra',
            current: 'Simulación actual',
            remove: 'Quitar de la comparación',
            clear: 'Borrar todo',
            hint: 'Mejores valores en verde. Haga clic en un nombre para modificarlo.',
            noResult: 'Ninguna simulación que fijar: elige un motor',
            added: 'Simulación fijada ({count}/{max})',
            show: 'Comparar',
            emptyTitle: 'Compara hasta {max} simulaciones',
            step1: '<b>Fija</b> la simulación actual',
            step2: '<b>Modifica</b> el cohete: motor, aletas, paracaídas…',
            step3: '<b>Compara</b> aquí apogeos, velocidades y trayectorias',
            pinCurrent: 'Fijar la simulación actual',
            backToDesign: 'Volver al diseño'
        },
        propellantMass: 'Propelente',
        addMass: 'Añadir una masa',
        removeMass: 'Eliminar la masa',
        stability: 'Estabilidad',
        flight: 'Vuelo',
        disclaimer: 'Vuelo vertical sin viento, estabilidad con las ecuaciones de Barrowman. Los resultados son estimaciones: comprueba tu cohete con una herramienta dedicada antes de volar.',
        tabs: {
            structure: 'Estructura',
            motor: 'Motor',
            flight: 'Vuelo'
        },
        sections: {
            noseCone: 'Cono de nariz',
            bodyTube: 'Tubo',
            fins: 'Aletas',
            masses: 'Otras masas',
            motor: 'Motor',
            motorMount: 'Dimensiones del motor',
            launch: 'Lanzamiento',
            recovery: 'Recuperación'
        },
        legend: {
            cg: 'Centro de gravedad',
            cp: 'Centro de presión',
            motor: 'Motor',
            masses: 'Otras masas',
            hint: 'Haz clic en una pieza para editarla',
            liftoff: 'Despegue',
            burnout: 'Fin de combustión'
        },
        mass: {
            eyebrow: 'Estructura',
            title: 'Masas',
            noseCone: 'Cono de nariz',
            bodyTube: 'Tubo',
            fins: 'Aletas',
            masses: 'Otras masas',
            motorDry: 'Motor (vacío)',
            propellant: 'Propelente',
            withoutMotor: 'Sin motor'
        },
        motor: {
            totalImpulse: 'Impulso total',
            averageThrust: 'Empuje medio',
            burnTime: 'Tiempo de combustión'
        },
        shapes: {
            OGIVE: 'Ojiva tangente',
            CONICAL: 'Cónica',
            PARABOLIC: 'Parabólica'
        },
        finCrossSections: {
            SQUARE: 'Cuadrado',
            ROUNDED: 'Redondeado',
            AIRFOIL: 'Aerodinámico'
        },
        fields: {
            shape: 'Forma',
            length: 'Longitud',
            diameter: 'Diámetro',
            massInGram: 'Masa',
            count: 'Número de aletas',
            rootChord: 'Cuerda de raíz',
            tipChord: 'Cuerda de punta',
            span: 'Envergadura',
            sweepLength: 'Flecha',
            distanceFromAftEnd: 'Distancia a la cola',
            thickness: 'Espesor',
            crossSection: 'Perfil',
            dryMassInGram: 'Masa en vacío',
            railLengthInMeter: 'Longitud del riel',
            launchAltitudeInMeter: 'Altitud del sitio',
            dragCoefficient: 'Coeficiente de arrastre',
            parachuteDiameter: 'Diámetro del paracaídas',
            parachuteDragCoefficient: 'Cd del paracaídas',
            ejectionDelayInSecond: 'Retardo de eyección',
            deploymentEvent: 'Despliegue del paracaídas',
            name: 'Nombre',
            position: 'Posición'
        },
        deployment: {
            BURNOUT: 'Retardo del motor',
            APOGEE: 'Electrónico (tras el apogeo)'
        },
        hints: {
            sweepLength: 'Entre los bordes de ataque de raíz y punta',
            finsMass: 'Todas las aletas',
            finThickness: 'Vacío: arrastre de las aletas a alta velocidad no calculado',
            dryMass: 'Carcasa, tobera, cierres',
            dragCoefficient: 'Normalmente 0,4 a 0,6',
            parachuteDiameter: 'Vacío: sin paracaídas',
            ejectionDelay: 'Tras la combustión, vacío: en el apogeo',
            ejectionDelayApogee: 'Tras el apogeo, vacío: en el apogeo',
            position: 'Posición del centro de cada masa, desde la punta.'
        },
        results: {
            stabilityMargin: 'Margen de estabilidad',
            burnoutStabilityMargin: 'Margen al fin de combustión',
            cp: 'Centro de presión (desde la punta)',
            liftoffCg: 'Centro de gravedad al despegue',
            burnoutCg: 'Centro de gravedad al fin de combustión',
            liftoffMass: 'Masa al despegue',
            burnoutMass: 'Masa al fin de combustión',
            apogee: 'Apogeo',
            maxVelocity: 'Velocidad máxima',
            railExitVelocity: 'Velocidad de salida del riel',
            groundHitVelocity: 'Velocidad de aterrizaje',
            maxAcceleration: 'Aceleración máxima',
            burnoutAltitude: 'Altitud al fin de combustión',
            optimalEjectionDelay: 'Retardo de eyección óptimo',
            deploymentAltitude: 'Altitud de apertura',
            flightTime: 'Duración del vuelo'
        },
        status: {
            UNSTABLE: 'Inestable',
            STABLE: 'Estable',
            OVERSTABLE: 'Demasiado estable'
        },
        warnings: {
            UNSTABLE: 'El cohete es inestable: el margen de estabilidad debe ser de al menos 1 calibre. Usa aletas más grandes o añade masa en la nariz.',
            OVERSTABLE: 'El cohete es demasiado estable (margen superior a 3 calibres): se orientará contra el viento.',
            NO_LIFTOFF: 'El empuje del motor es demasiado bajo para que el cohete despegue.',
            LOW_RAIL_EXIT_VELOCITY: 'La velocidad de salida del riel es inferior a 15 m/s: usa un riel más largo o un motor más potente.',
            NO_PARACHUTE: 'Sin paracaídas: el cohete cae libremente.',
            DEPLOYMENT_AFTER_LANDING: 'El retardo de eyección es demasiado largo: el cohete aterriza antes de abrir el paracaídas.',
            HIGH_DEPLOYMENT_VELOCITY: 'El paracaídas se abre a más de 20 m/s: ajusta el retardo de eyección al valor óptimo.',
            HIGH_LANDING_VELOCITY: 'La velocidad de aterrizaje supera 7 m/s: usa un paracaídas más grande.',
            TRANSONIC: 'El cohete supera Mach 0,8: el aumento del arrastre cerca de Mach 1 se estima, los resultados son menos precisos.',
            SUPERSONIC: 'El cohete supera Mach 1: la estabilidad calculada solo es válida en régimen subsónico y las aletas deben resistir el flameo. Comprueba tu cohete con una herramienta específica.'
        },
        list: {
            title: 'Mis cohetes',
            empty: 'Ningún cohete guardado',
            open: 'Abrir',
            loadFailed: 'No se pudo obtener la lista de cohetes',
            deleteFailed: 'No se pudo eliminar'
        },
        chart: {
            time: 'Tiempo (s)',
            altitude: 'Altitud',
            velocity: 'Velocidad'
        }
    },
    validation: {
        required: 'Campo obligatorio',
        notNumber: 'El valor no es un número',
        notInteger: 'El valor no es un entero',
        greaterThan: 'El valor debe ser > {min}',
        greaterOrEqual: 'El valor debe ser >= {min}',
        range: 'El valor debe estar en [{min};{max}]',
        maxSize: 'Máximo {max} caracteres',
        emailRequired: 'El correo electrónico es obligatorio',
        emailInvalid: 'El correo electrónico debe ser válido',
        passwordLength: 'La contraseña debe tener entre 8 y 30 caracteres',
        passwordNumber: 'Al menos un número',
        passwordLowercase: 'Al menos una letra minúscula',
        passwordUppercase: 'Al menos una letra mayúscula',
        passwordSpecial: 'Al menos un carácter especial',
        passwordWhitespace: 'Sin espacios'
    }
}
