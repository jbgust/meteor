export const news = [
    {
        id: 18,
        html: `<ul>
                        <li>
                            <b>January 2024</b>
                            <ul>
                                <li>UI upgrade</li>
                                <li>Bugs fix</li>
                                <li>Migration from Vue 2 to Vue 3</li>
                                <li>Migration from Vuetify 2 to Vuetify 3</li>
                            </ul>
                        </li>
                    </ul>`
    }, {
        id: 19,
        html: `<ul>
                        <li>
                            <b>February 2025</b>
                            <ul>
                                <li>Add new menu to display ressources about rocketry.</li>
                                <li>Show donation objective for the year.</li>
                                <li>Libraries updates.</li>
                            </ul>
                        </li>
                    </ul>`
    }, {
        id: 20,
        html: `<ul>
                        <li>
                            <b>December 2026</b>
                            <ul>
                                <li>Meteor is saved! It will not shut down: its maintenance and development now continue with the help of AI.
                                    The access terms of the application will change, more details soon.</li>
                                <li>New graphical design: new home page, refreshed motor design tool and better display on mobile.</li>
                                <li>Grain preview: the grain shape is drawn as you fill the form, with an animation showing how it burns.</li>
                            </ul>
                        </li>
                    </ul>`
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
