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
                'Meteor is saved! It will not shut down: its maintenance and development now continue with the help of AI. The access terms of the application will change, more details soon.',
                'New graphical design: new home page, refreshed motor design tool and better display on mobile.',
                'Grain preview: the grain shape is drawn as you fill the form, with an animation showing how it burns.',
                'Meteor is now available in English, French, Italian and Spanish.'
            ]),
            fr: newsHtml('Décembre 2026', [
                'Meteor est sauvé ! Il ne fermera pas : sa maintenance et son développement continuent désormais avec l\'aide de l\'IA. Les modalités d\'accès à l\'application vont évoluer, plus de détails prochainement.',
                'Nouveau design : nouvelle page d\'accueil, outil de conception rafraîchi et meilleur affichage sur mobile.',
                'Aperçu du bloc : sa forme est dessinée pendant que vous remplissez le formulaire, avec une animation de sa combustion.',
                'Meteor est désormais disponible en anglais, français, italien et espagnol.'
            ]),
            it: newsHtml('Dicembre 2026', [
                'Meteor è salvo! Non chiuderà: la manutenzione e lo sviluppo continuano ora con l\'aiuto dell\'IA. Le modalità di accesso all\'applicazione cambieranno, maggiori dettagli a breve.',
                'Nuova grafica: nuova home page, strumento di progettazione rinnovato e migliore visualizzazione su mobile.',
                'Anteprima del grano: la sua forma viene disegnata mentre compili il modulo, con un\'animazione della combustione.',
                'Meteor è ora disponibile in inglese, francese, italiano e spagnolo.'
            ]),
            es: newsHtml('Diciembre 2026', [
                '¡Meteor se ha salvado! No cerrará: su mantenimiento y desarrollo continúan ahora con la ayuda de la IA. Las condiciones de acceso a la aplicación van a cambiar, pronto más detalles.',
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
