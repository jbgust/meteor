<template>
    <div class="home">
        <section class="hero">
            <div class="hero-stars" aria-hidden="true"></div>
            <div class="hero-meteor" aria-hidden="true"></div>
            <div class="hero-inner">
                <div class="hero-text">
                    <div class="hero-chip">
                        <v-icon size="16">mdi-rocket-launch</v-icon>
                        Free &middot; Open source &middot; Based on JSRM
                    </div>
                    <h1>
                        Design your <span class="hero-highlight">solid rocket motor</span>
                    </h1>
                    <p class="hero-subtitle">
                        Meteor is a modern and free application that helps you to design your motor:
                        pick a propellant and a grain, get thrust, pressure and the optimal nozzle in seconds.
                    </p>
                    <div class="hero-actions">
                        <v-btn :to="'/motorDesign'" id="btnTryIt" color="accent" variant="flat" size="large" append-icon="mdi-arrow-right">
                            Try it!
                        </v-btn>
                        <v-btn :to="'/demo'" variant="outlined" size="large" class="hero-btn-ghost" prepend-icon="mdi-play">
                            View demo
                        </v-btn>
                    </div>
                    <div class="hero-signup">
                        No account yet?
                        <router-link to="/signup">Sign up for METEOR</router-link>
                        to save your motors and propellants.
                    </div>
                </div>
                <div class="hero-visual" aria-hidden="true">
                    <div class="hero-visual-glow"></div>
                    <hero-grain class="hero-grain-svg"/>
                    <div class="hero-visual-caption">Finocyl grain &middot; burn simulation</div>
                </div>
            </div>
            <div class="hero-stats">
                <div><b>7</b><span>grain configurations</span></div>
                <div><b>Any</b><span>solid propellant</span></div>
                <div><b>100%</b><span>free, no ads</span></div>
            </div>
        </section>

        <section class="meteor-page revival-section">
            <div class="revival-card">
                <div class="revival-icon"><v-icon size="30">mdi-robot-happy-outline</v-icon></div>
                <div class="revival-body">
                    <div class="meteor-eyebrow">Good news</div>
                    <h2>Saved by AI: Meteor keeps flying!</h2>
                    <p>
                        Meteor was due to shut down at the end of 2026. Thanks to AI, the project has been saved:
                        its maintenance and development are now carried out with the help of AI, so Meteor will keep
                        helping you design your motors.
                    </p>
                    <p class="revival-access">
                        <v-icon size="18">mdi-information-outline</v-icon>
                        <span>The <b>access terms</b> of the application will change. More details will be published here soon.</span>
                    </p>
                </div>
                <div class="revival-actions">
                    <v-btn color="primary" variant="flat" href="mailto:meteor@open-sky.fr?subject=METEOR" append-icon="mdi-email-edit-outline">Contact</v-btn>
                </div>
            </div>
        </section>

        <section class="meteor-page pt-0">
            <div class="section-head">
                <div class="meteor-eyebrow">Why using it?</div>
                <h2>Everything you need to design your motor</h2>
            </div>
            <div class="features">
                <div class="feature" v-for="feature in features" :key="feature.title">
                    <div class="feature-icon"><v-icon>{{ feature.icon }}</v-icon></div>
                    <h3>{{ feature.title }}</h3>
                    <p v-html="feature.text"></p>
                </div>
            </div>
        </section>

        <section class="band">
            <div class="meteor-page news-grid">
                <div>
                    <div class="meteor-eyebrow">Release notes</div>
                    <h2 class="mb-6">What's new!</h2>
                    <news-content/>
                </div>
                <div>
                    <div class="meteor-eyebrow">Roadmap</div>
                    <h2 class="mb-6">Next features</h2>
                    <ul class="roadmap">
                        <li class="roadmap-highlight">
                            <v-icon size="20">mdi-star-four-points-outline</v-icon>
                            <span>New way to compute star grain, (contribution needed, feel free to contact us)</span>
                        </li>
                        <li><v-icon size="20">mdi-weather-windy</v-icon><span>Erosive burning design helper</span></li>
                        <li><v-icon size="20">mdi-chart-multiple</v-icon><span>Comparison of multiple motor configurations on one same graph</span></li>
                        <li><v-icon size="20">mdi-auto-fix</v-icon><span>Automatic optimization of the configuration (ex: finding best grain core diameter)</span></li>
                        <li><v-icon size="20">mdi-translate</v-icon><span>Support of other languages (contribution needed, feel free to contact us)</span></li>
                    </ul>
                    <v-btn variant="outlined" color="primary" class="mt-4" href="mailto:meteor@open-sky.fr?subject=New Feature METEOR" append-icon="mdi-email-edit-outline">
                        Request new feature
                    </v-btn>
                </div>
            </div>
        </section>

        <section class="meteor-page">
            <div class="about">
                <div class="about-icon"><v-icon size="34">mdi-language-java</v-icon></div>
                <div>
                    <div class="meteor-eyebrow">About JSRM</div>
                    <h2>Java Solid Rocket Motor</h2>
                    <ul>
                        <li>Meteor uses <a href="https://github.com/jbgust/jsrm" target="_blank">JSRM library</a> as computation model.</li>
                        <li>It works with any solid propellant</li>
                        <li>It works with many grain configuration</li>
                        <li>JSRM is the Java implementation of SRM Excel file made By <a href="https://www.nakka-rocketry.net/author.html" target="_blank">Richard Nakka</a>.</li>
                    </ul>
                </div>
            </div>
        </section>

    </div>
</template>

<script>
import NewsContent from './news/NewsContent.vue'
import HeroGrain from './HeroGrain.vue'

export default {
    name: 'HomePage',
    components: { NewsContent, HeroGrain },
    data() {
        return {
            features: [
                { icon: 'mdi-currency-usd-off', title: 'Free', text: 'It\'s free, why taking a paid solution?' },
                { icon: 'mdi-check-decagram-outline', title: 'Reliable results', text: 'Meteor uses the same calculation model as the famous <a href="https://www.nakka-rocketry.net/softw.html#SRM" target="_blank">SRM Excel file</a>' },
                { icon: 'mdi-flask-outline', title: 'Any propellant', text: 'Compatible with any solid propellant' },
                { icon: 'mdi-star-four-points-outline', title: 'Multiple grain configurations', text: 'C slot, end burner, finocyl, hollow cylinder, moon burner, rod and tube, star' },
                { icon: 'mdi-gesture-tap', title: 'Easy to use', text: 'Fill the form, submit, read the thrust curve.' },
                { icon: 'mdi-content-save-outline', title: 'Save your work', text: 'Keep your motors and custom propellants in your account.' },
                { icon: 'mdi-cone', title: 'Optimal nozzle design', text: 'By default Meteor computes the best nozzle expansion ratio' },
                { icon: 'mdi-tune-variant', title: 'Advanced configuration', text: 'Tweak computation model with an advanced configuration' },
                { icon: 'mdi-ruler-square-compass', title: 'Nozzle dimensioning tool', text: 'Get the convergent and divergent lengths of your nozzle.' }
            ]
        }
    }
}
</script>

<style lang="css" scoped>
    .home h2 {
        font-size: clamp(1.5rem, 1.1rem + 1.4vw, 2.1rem);
        line-height: 1.2;
        color: #0F172A;
    }

    /* Hero */
    .hero {
        position: relative;
        overflow: hidden;
        color: #fff;
        background:
            radial-gradient(ellipse 80% 60% at 75% 40%, rgba(54, 81, 212, .45) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 10% 100%, rgba(14, 165, 233, .25) 0%, transparent 60%),
            linear-gradient(180deg, #0B1230 0%, #121B47 100%);
    }
    .hero-stars {
        position: absolute;
        inset: 0;
        opacity: .7;
        background-image:
            radial-gradient(1px 1px at 20px 30px, #fff, transparent),
            radial-gradient(1px 1px at 120px 80px, rgba(255, 255, 255, .8), transparent),
            radial-gradient(1.5px 1.5px at 220px 140px, #fff, transparent),
            radial-gradient(1px 1px at 300px 40px, rgba(255, 255, 255, .6), transparent),
            radial-gradient(1px 1px at 360px 200px, #fff, transparent),
            radial-gradient(1.5px 1.5px at 60px 220px, rgba(255, 255, 255, .7), transparent);
        background-size: 400px 260px;
    }
    .hero-meteor {
        position: absolute;
        top: 12%;
        left: -10%;
        width: 180px;
        height: 2px;
        border-radius: 2px;
        background: linear-gradient(90deg, transparent, rgba(255, 181, 71, .9));
        transform: rotate(18deg);
        animation: meteor 7s ease-in 1s infinite;
        opacity: 0;
    }
    @keyframes meteor {
        0% { transform: translate(0, 0) rotate(18deg); opacity: 0; }
        5% { opacity: 1; }
        18% { transform: translate(110vw, 36vw) rotate(18deg); opacity: 0; }
        100% { transform: translate(110vw, 36vw) rotate(18deg); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
        .hero-meteor { display: none; }
    }
    .hero-inner {
        position: relative;
        max-width: 1200px;
        margin: 0 auto;
        padding: 48px 20px 24px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 32px;
        align-items: center;
    }
    @media (min-width: 960px) {
        .hero-inner {
            grid-template-columns: 1.15fr .85fr;
            padding: 80px 24px 40px;
        }
    }
    .hero-chip {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: .8rem;
        font-weight: 500;
        background: rgba(255, 255, 255, .08);
        border: 1px solid rgba(255, 255, 255, .14);
        color: rgba(255, 255, 255, .85);
    }
    .hero h1 {
        margin: 18px 0 16px;
        font-size: clamp(2.2rem, 1.4rem + 3.6vw, 3.9rem);
        line-height: 1.05;
        font-weight: 700;
        letter-spacing: -.025em;
    }
    .hero-highlight {
        background: linear-gradient(90deg, #FFB547 0%, #F26B1D 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
    }
    .hero-subtitle {
        max-width: 560px;
        font-size: clamp(1rem, .95rem + .3vw, 1.15rem);
        line-height: 1.6;
        color: rgba(255, 255, 255, .78);
    }
    .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 28px;
    }
    .hero-btn-ghost {
        color: #fff !important;
        border-color: rgba(255, 255, 255, .35) !important;
    }
    .hero-signup {
        margin-top: 18px;
        font-size: .9rem;
        color: rgba(255, 255, 255, .65);
    }
    .hero-signup a {
        color: #FFB547;
        font-weight: 600;
    }
    .hero-visual {
        position: relative;
        width: min(78vw, 380px);
        aspect-ratio: 1;
        margin: 0 auto;
    }
    .hero-visual-glow {
        position: absolute;
        inset: 8%;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(242, 107, 29, .28) 0%, transparent 70%);
    }
    .hero-grain-svg {
        position: relative;
    }
    .hero-visual-caption {
        position: absolute;
        bottom: -6px;
        left: 0;
        right: 0;
        text-align: center;
        font-size: .75rem;
        letter-spacing: .06em;
        text-transform: uppercase;
        color: rgba(255, 255, 255, .5);
    }
    .hero-stats {
        position: relative;
        max-width: 1200px;
        margin: 0 auto;
        padding: 24px 20px 40px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
    }
    .hero-stats > div {
        display: flex;
        flex-direction: column;
        padding-left: 14px;
        border-left: 2px solid rgba(255, 181, 71, .6);
    }
    .hero-stats b {
        font-family: var(--v-font-heading);
        font-size: clamp(1.3rem, 1rem + 1.2vw, 1.9rem);
    }
    .hero-stats span {
        font-size: .8rem;
        color: rgba(255, 255, 255, .65);
    }

    /* AI revival announcement */
    .revival-section {
        padding-top: 0 !important;
        padding-bottom: 32px !important;
    }
    .revival-card {
        margin-top: 32px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 16px 24px;
        padding: 24px;
        border-radius: 18px;
        background: linear-gradient(135deg, #FFFFFF 0%, #F1F4FF 100%);
        border: 1px solid rgba(54, 81, 212, .22);
        box-shadow: 0 10px 30px rgba(54, 81, 212, .10);
    }
    .revival-icon {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        background: linear-gradient(135deg, #3651D4 0%, #0EA5E9 100%);
        flex-shrink: 0;
        align-self: flex-start;
    }
    .revival-body {
        flex: 1 1 380px;
    }
    .revival-body h2 {
        font-size: 1.35rem !important;
        margin: 2px 0 6px;
    }
    .revival-body p {
        color: rgba(15, 23, 42, .75);
        line-height: 1.6;
        margin: 0;
    }
    .revival-access {
        display: flex;
        gap: 8px;
        align-items: flex-start;
        margin-top: 12px !important;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(242, 107, 29, .08);
        color: #7A3208 !important;
    }
    .revival-access .v-icon {
        margin-top: 3px;
        color: var(--meteor-accent);
    }
    .revival-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }

    /* Features */
    .section-head {
        margin-bottom: 28px;
    }
    .features {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 16px;
    }
    .feature {
        padding: 22px;
        border-radius: var(--meteor-radius);
        background: #fff;
        border: 1px solid var(--meteor-border);
        box-shadow: var(--meteor-shadow);
        transition: transform .2s, box-shadow .2s;
    }
    .feature:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 28px rgba(15, 23, 42, .10);
    }
    .feature-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgb(var(--v-theme-primary));
        background: rgba(54, 81, 212, .10);
        margin-bottom: 14px;
    }
    @media (max-width: 599px) {
        .features {
            grid-template-columns: 1fr;
            gap: 10px;
        }
        .feature {
            display: grid;
            grid-template-columns: 40px 1fr;
            column-gap: 14px;
            padding: 16px;
        }
        .feature-icon {
            grid-row: span 2;
            width: 40px;
            height: 40px;
            margin-bottom: 0;
        }
        .hero-visual {
            width: min(62vw, 300px);
        }
    }
    .feature h3 {
        font-size: 1.05rem;
        margin-bottom: 6px;
        color: #0F172A;
    }
    .feature p {
        margin: 0;
        font-size: .92rem;
        line-height: 1.55;
        color: rgba(15, 23, 42, .7);
    }

    /* News and roadmap */
    .band {
        background: #fff;
        border-top: 1px solid var(--meteor-border);
        border-bottom: 1px solid var(--meteor-border);
    }
    .news-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 48px;
    }
    @media (min-width: 960px) {
        .news-grid {
            grid-template-columns: 1.2fr 1fr;
        }
    }
    .news-grid :deep(.news-timeline) {
        margin: 0;
    }
    .roadmap {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 10px;
    }
    .roadmap li {
        display: flex;
        gap: 12px;
        align-items: flex-start;
        padding: 14px 16px;
        border-radius: 12px;
        background: rgb(var(--v-theme-background));
        line-height: 1.5;
    }
    .roadmap li .v-icon {
        color: rgb(var(--v-theme-primary));
        margin-top: 1px;
    }
    .roadmap-highlight {
        background: rgba(242, 107, 29, .08) !important;
        border: 1px solid rgba(242, 107, 29, .25);
    }
    .roadmap-highlight .v-icon {
        color: var(--meteor-accent) !important;
    }

    /* About */
    .about {
        display: flex;
        flex-wrap: wrap;
        gap: 20px 28px;
        padding: 28px;
        border-radius: 18px;
        background: linear-gradient(135deg, rgba(54, 81, 212, .07) 0%, rgba(14, 165, 233, .07) 100%);
        border: 1px solid rgba(54, 81, 212, .12);
    }
    .about-icon {
        width: 64px;
        height: 64px;
        border-radius: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        background: linear-gradient(135deg, #3651D4 0%, #0EA5E9 100%);
        flex-shrink: 0;
    }
    .about > div:last-child {
        flex: 1 1 320px;
    }
    .about ul {
        margin-top: 12px;
        padding-left: 20px;
        line-height: 1.8;
        color: rgba(15, 23, 42, .8);
    }
</style>
