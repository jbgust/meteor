// Release notes: one HTML text per language (English is used when a language is missing)
function newsHtml(date, items) {
    return `<ul><li><b>${date}</b><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul></li></ul>`
}

export const news = [
    {
        id: 18,
        html: {
            en: newsHtml('January 2024', ['UI upgrade', 'Bugs fix', 'Migration from Vue 2 to Vue 3', 'Migration from Vuetify 2 to Vuetify 3']),
            fr: newsHtml('Janvier 2024', ['Amélioration de l\'interface', 'Corrections de bugs', 'Migration de Vue 2 vers Vue 3', 'Migration de Vuetify 2 vers Vuetify 3']),
            it: newsHtml('Gennaio 2024', ['Miglioramento dell\'interfaccia', 'Correzione di bug', 'Migrazione da Vue 2 a Vue 3', 'Migrazione da Vuetify 2 a Vuetify 3']),
            es: newsHtml('Enero 2024', ['Mejora de la interfaz', 'Corrección de errores', 'Migración de Vue 2 a Vue 3', 'Migración de Vuetify 2 a Vuetify 3'])
        }
    }, {
        id: 19,
        html: {
            en: newsHtml('February 2025', ['Add new menu to display ressources about rocketry.', 'Show donation objective for the year.', 'Libraries updates.']),
            fr: newsHtml('Février 2025', ['Nouveau menu présentant des ressources sur la fuséologie.', 'Affichage de l\'objectif de dons de l\'année.', 'Mise à jour des bibliothèques.']),
            it: newsHtml('Febbraio 2025', ['Nuovo menu con risorse sulla missilistica.', 'Visualizzazione dell\'obiettivo di donazioni dell\'anno.', 'Aggiornamento delle librerie.']),
            es: newsHtml('Febrero 2025', ['Nuevo menú con recursos sobre cohetería.', 'Se muestra el objetivo de donaciones del año.', 'Actualización de bibliotecas.'])
        }
    }, {
        id: 20,
        html: {
            en: newsHtml('December 2026', [
                'New graphical design: new home page, refreshed motor design tool and better display on mobile.',
                'Grain preview: the grain shape is drawn as you fill the form, with an animation showing how it burns.',
                'Meteor is now available in English, French, Italian and Spanish.'
            ]),
            fr: newsHtml('Décembre 2026', [
                'Nouveau design : nouvelle page d\'accueil, outil de conception rafraîchi et meilleur affichage sur mobile.',
                'Aperçu du bloc : sa forme est dessinée pendant que vous remplissez le formulaire, avec une animation de sa combustion.',
                'Meteor est désormais disponible en anglais, français, italien et espagnol.'
            ]),
            it: newsHtml('Dicembre 2026', [
                'Nuova grafica: nuova home page, strumento di progettazione rinnovato e migliore visualizzazione su mobile.',
                'Anteprima del grano: la sua forma viene disegnata mentre compili il modulo, con un\'animazione della combustione.',
                'Meteor è ora disponibile in inglese, francese, italiano e spagnolo.'
            ]),
            es: newsHtml('Diciembre 2026', [
                'Nuevo diseño: nueva página de inicio, herramienta de diseño renovada y mejor visualización en móvil.',
                'Vista previa del grano: su forma se dibuja mientras rellenas el formulario, con una animación de su combustión.',
                'Meteor ya está disponible en inglés, francés, italiano y español.'
            ])
        }
    }, {
        id: 21,
        html: {
            en: newsHtml('December 2026', ['The star grain is available again.']),
            fr: newsHtml('Décembre 2026', ['Le bloc étoile est à nouveau disponible.']),
            it: newsHtml('Dicembre 2026', ['Il grano a stella è di nuovo disponibile.']),
            es: newsHtml('Diciembre 2026', ['El grano estrella vuelve a estar disponible.'])
        }
    }, {
        id: 22,
        html: {
            en: newsHtml('December 2026', [
                'New Rocket design tool: draw your rocket (nose cone, body tube, fins, parachute and masses), check its stability (Barrowman center of pressure, static margin) and simulate its flight (apogee, speeds, parachute deployment, landing speed). Results compared to OpenRocket.',
                'Fly your rocket with a motor designed in Meteor, a commercial motor from thrustcurve.org or a .eng file, and compare up to 5 simulations on the same chart.'
            ]),
            fr: newsHtml('Décembre 2026', [
                'Nouvel outil Conception fusée : dessinez votre fusée (ogive, tube, ailerons, parachute et masses), vérifiez sa stabilité (centre de poussée de Barrowman, marge statique) et simulez son vol (apogée, vitesses, ouverture du parachute, vitesse à l\'atterrissage). Résultats comparés à OpenRocket.',
                'Faites voler votre fusée avec un moteur conçu dans Meteor, un moteur du commerce de thrustcurve.org ou un fichier .eng, et comparez jusqu\'à 5 simulations sur un même graphique.'
            ]),
            it: newsHtml('Dicembre 2026', [
                'Nuovo strumento Progettazione razzo: disegna il tuo razzo (ogiva, tubo, alette, paracadute e masse), verifica la sua stabilità (centro di pressione di Barrowman, margine statico) e simula il suo volo (apogeo, velocità, apertura del paracadute, velocità di atterraggio). Risultati confrontati con OpenRocket.',
                'Fai volare il tuo razzo con un motore progettato in Meteor, un motore commerciale di thrustcurve.org o un file .eng, e confronta fino a 5 simulazioni sullo stesso grafico.'
            ]),
            es: newsHtml('Diciembre 2026', [
                'Nueva herramienta Diseño de cohete: dibuja tu cohete (ojiva, tubo, aletas, paracaídas y masas), comprueba su estabilidad (centro de presión de Barrowman, margen estático) y simula su vuelo (apogeo, velocidades, apertura del paracaídas, velocidad de aterrizaje). Resultados comparados con OpenRocket.',
                'Haz volar tu cohete con un motor diseñado en Meteor, un motor comercial de thrustcurve.org o un archivo .eng, y compara hasta 5 simulaciones en un mismo gráfico.'
            ])
        }
    }, {
        id: 23,
        html: {
            en: newsHtml('December 2026', [
                'Meteor is now serverless: computations run in your browser and no account is needed anymore.',
                'Your motors, propellants and rockets are saved in this browser: export them from the Backup page to keep them safe or use them on another device.',
                'Coming from the previous version of Meteor? Export your data there with "Export my data", then import the file in the Backup page.'
            ]),
            fr: newsHtml('Décembre 2026', [
                'Meteor fonctionne désormais sans serveur : les calculs tournent dans votre navigateur et aucun compte n\'est plus nécessaire.',
                'Vos moteurs, propergols et fusées sont enregistrés dans ce navigateur : exportez-les depuis la page Sauvegarde pour les garder en lieu sûr ou les utiliser sur un autre appareil.',
                'Vous utilisiez l\'ancienne version de Meteor ? Exportez-y vos données avec « Exporter mes données », puis importez le fichier dans la page Sauvegarde.'
            ]),
            it: newsHtml('Dicembre 2026', [
                'Meteor ora funziona senza server: i calcoli vengono eseguiti nel tuo browser e non serve più alcun account.',
                'I tuoi motori, propellenti e razzi sono salvati in questo browser: esportali dalla pagina Backup per conservarli al sicuro o usarli su un altro dispositivo.',
                'Usavi la versione precedente di Meteor? Esporta lì i tuoi dati con «Esporta i miei dati», poi importa il file nella pagina Backup.'
            ]),
            es: newsHtml('Diciembre 2026', [
                'Meteor ahora funciona sin servidor: los cálculos se ejecutan en tu navegador y ya no se necesita ninguna cuenta.',
                'Tus motores, propelentes y cohetes se guardan en este navegador: expórtalos desde la página Copia de seguridad para conservarlos o usarlos en otro dispositivo.',
                '¿Usabas la versión anterior de Meteor? Exporta allí tus datos con «Exportar mis datos» y luego importa el archivo en la página Copia de seguridad.'
            ])
        }
    }
]

export function getReadNewsIds() {
    let newsRead = []
    if (localStorage.getItem('newsRead')) {
        newsRead = JSON.parse(localStorage.getItem('newsRead'))
    }
    return newsRead
}

export function getNewNewsIds() {
    let newsRead = getReadNewsIds()
    return news.filter((value) => newsRead.indexOf(value.id) < 0).map(value => value.id)
}

export function markNewsAsRead(readedNews) {
    let newsIds = getReadNewsIds()
    newsIds.push(...readedNews)
    localStorage.setItem('newsRead', JSON.stringify(newsIds))
}
