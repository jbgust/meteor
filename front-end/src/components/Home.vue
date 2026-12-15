<template>
    <div class="home">
        <section class="hero">
            <div class="hero-stars" aria-hidden="true"></div>
            <div class="hero-meteor" aria-hidden="true"></div>
            <div class="hero-inner">
                <div class="hero-text">
                    <div class="hero-chip">
                        <v-icon size="16">mdi-rocket-launch</v-icon>
                        {{ $t('home.chip') }}
                    </div>
                    <i18n-t scope="global" keypath="home.title" tag="h1">
                        <template v-slot:highlight><span class="hero-highlight">{{ $t('home.titleHighlight') }}</span></template>
                    </i18n-t>
                    <p class="hero-subtitle">{{ $t('home.subtitle') }}</p>
                    <div class="hero-actions">
                        <v-btn :to="'/motorDesign'" id="btnTryIt" color="accent" variant="flat" size="large" append-icon="mdi-arrow-right">
                            {{ $t('home.tryIt') }}
                        </v-btn>
                        <v-btn :to="'/demo'" variant="outlined" size="large" class="hero-btn-ghost" prepend-icon="mdi-play">
                            {{ $t('home.viewDemo') }}
                        </v-btn>
                    </div>
                    <i18n-t scope="global" keypath="home.backupHint" tag="div" class="hero-backup">
                        <template v-slot:link><router-link to="/backup">{{ $t('home.backupLink') }}</router-link></template>
                    </i18n-t>
                </div>
                <div class="hero-visual" aria-hidden="true">
                    <div class="hero-visual-glow"></div>
                    <hero-grain class="hero-grain-svg"/>
                    <div class="hero-visual-caption">{{ $t('home.grainCaption') }}</div>
                </div>
            </div>
            <div class="hero-stats">
                <div><b>7</b><span>{{ $t('home.stats.grains') }}</span></div>
                <div><b>{{ $t('home.stats.any') }}</b><span>{{ $t('home.stats.anyLabel') }}</span></div>
                <div><b>100%</b><span>{{ $t('home.stats.free') }}</span></div>
            </div>
        </section>

        <section class="meteor-page revival-section">
            <div class="revival-card">
                <div class="revival-icon"><v-icon size="30">mdi-robot-happy-outline</v-icon></div>
                <div class="revival-body">
                    <div class="meteor-eyebrow">{{ $t('home.revival.eyebrow') }}</div>
                    <h2>{{ $t('home.revival.title') }}</h2>
                    <p>{{ $t('home.revival.text') }}</p>
                    <p class="revival-access">
                        <v-icon size="18">mdi-information-outline</v-icon>
                        <span v-html="$t('home.revival.access')"></span>
                    </p>
                </div>
                <div class="revival-actions">
                    <v-btn color="primary" variant="flat" href="mailto:meteor@open-sky.fr?subject=METEOR" append-icon="mdi-email-edit-outline">{{ $t('common.contact') }}</v-btn>
                </div>
            </div>
        </section>

        <section id="homeRocket" class="meteor-page pt-0 rocket-section">
            <div class="rocket-card">
                <div class="rocket-body">
                    <div class="rocket-eyebrow">
                        <span class="meteor-eyebrow">{{ $t('home.rocket.eyebrow') }}</span>
                        <v-chip size="small" variant="tonal" color="accent" prepend-icon="mdi-clock-outline">{{ $t('common.comingSoon') }}</v-chip>
                    </div>
                    <h2>{{ $t('home.rocket.title') }}</h2>
                    <p>{{ $t('home.rocket.text') }}</p>
                    <ul class="rocket-points">
                        <li v-for="point in rocketPoints" :key="point.key">
                            <v-icon size="20">{{ point.icon }}</v-icon>
                            <span>{{ $t(`home.rocket.points.${point.key}`) }}</span>
                        </li>
                    </ul>
                    <v-btn id="btnRocketDemo" :to="'/rocket-demo'" color="primary" variant="flat" class="mt-5" prepend-icon="mdi-play">
                        {{ $t('home.rocket.viewDemo') }}
                    </v-btn>
                </div>
                <figure class="rocket-visual">
                    <hero-rocket/>
                    <figcaption>{{ $t('home.rocket.caption') }}</figcaption>
                </figure>
            </div>
        </section>

        <section class="meteor-page pt-0">
            <div class="section-head">
                <div class="meteor-eyebrow">{{ $t('home.why') }}</div>
                <h2>{{ $t('home.whyTitle') }}</h2>
            </div>
            <div class="features">
                <div class="feature" v-for="feature in features" :key="feature.key">
                    <div class="feature-icon"><v-icon>{{ feature.icon }}</v-icon></div>
                    <h3>{{ $t(`home.features.${feature.key}.title`) }}</h3>
                    <p v-html="$t(`home.features.${feature.key}.text`)"></p>
                </div>
            </div>
        </section>

        <section class="band">
            <div class="meteor-page news-grid">
                <div>
                    <div class="meteor-eyebrow">{{ $t('news.releaseNotes') }}</div>
                    <h2 class="mb-6">{{ $t('news.whatsNew') }}</h2>
                    <news-content/>
                </div>
                <div>
                    <div class="meteor-eyebrow">{{ $t('home.roadmap') }}</div>
                    <h2 class="mb-6">{{ $t('home.nextFeatures') }}</h2>
                    <ul class="roadmap">
                        <li><v-icon size="20">mdi-weather-windy</v-icon><span>{{ $t('home.roadmapItems.erosive') }}</span></li>
                        <li><v-icon size="20">mdi-chart-multiple</v-icon><span>{{ $t('home.roadmapItems.compare') }}</span></li>
                        <li><v-icon size="20">mdi-auto-fix</v-icon><span>{{ $t('home.roadmapItems.optimization') }}</span></li>
                    </ul>
                    <v-btn variant="outlined" color="primary" class="mt-4" href="mailto:meteor@open-sky.fr?subject=New Feature METEOR" append-icon="mdi-email-edit-outline">
                        {{ $t('home.requestFeature') }}
                    </v-btn>
                </div>
            </div>
        </section>

        <section class="meteor-page">
            <div class="about">
                <div class="about-icon"><v-icon size="34">mdi-language-java</v-icon></div>
                <div>
                    <div class="meteor-eyebrow">{{ $t('home.about.eyebrow') }}</div>
                    <h2>{{ $t('home.about.title') }}</h2>
                    <ul>
                        <li v-html="$t('home.about.library')"></li>
                        <li>{{ $t('home.about.anyPropellant') }}</li>
                        <li>{{ $t('home.about.manyGrains') }}</li>
                        <li v-html="$t('home.about.nakka')"></li>
                    </ul>
                </div>
            </div>
        </section>

    </div>
</template>

<script>
import NewsContent from './news/NewsContent.vue'
import HeroGrain from './HeroGrain.vue'
import HeroRocket from './HeroRocket.vue'

export default {
    name: 'HomePage',
    components: { NewsContent, HeroGrain, HeroRocket },
    data() {
        return {
            // texts in the home.rocket.points messages
            rocketPoints: [
                { key: 'stability', icon: 'mdi-scale-balance' },
                { key: 'flight', icon: 'mdi-chart-bell-curve' },
                { key: 'motor', icon: 'mdi-fire' },
                { key: 'qualified', icon: 'mdi-check-decagram-outline' }
            ],
            // texts in the home.features messages
            features: [
                { key: 'free', icon: 'mdi-currency-usd-off' },
                { key: 'reliable', icon: 'mdi-check-decagram-outline' },
                { key: 'propellant', icon: 'mdi-flask-outline' },
                { key: 'grains', icon: 'mdi-star-four-points-outline' },
                { key: 'easy', icon: 'mdi-gesture-tap' },
                { key: 'save', icon: 'mdi-content-save-outline' },
                { key: 'nozzle', icon: 'mdi-cone' },
                { key: 'advanced', icon: 'mdi-tune-variant' },
                { key: 'dimensioning', icon: 'mdi-ruler-square-compass' }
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
    .hero-backup {
        margin-top: 18px;
        font-size: .9rem;
        color: rgba(255, 255, 255, .65);
    }
    .hero-backup a {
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

    /* Rocket design module */
    .rocket-section {
        padding-bottom: 32px !important;
    }
    .rocket-card {
        display: grid;
        grid-template-columns: 1fr;
        gap: 24px 40px;
        align-items: center;
        padding: 28px;
        border-radius: 18px;
        background: #fff;
        border: 1px solid var(--meteor-border);
        box-shadow: var(--meteor-shadow);
    }
    @media (min-width: 960px) {
        .rocket-card {
            grid-template-columns: 1fr 1.1fr;
            padding: 36px;
        }
    }
    .rocket-eyebrow {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
    }
    .rocket-body h2 {
        margin: 6px 0 10px;
    }
    .rocket-body p {
        color: rgba(15, 23, 42, .75);
        line-height: 1.6;
    }
    .rocket-points {
        list-style: none;
        padding: 0;
        margin: 16px 0 0;
        display: grid;
        gap: 8px;
    }
    .rocket-points li {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        line-height: 1.5;
        color: rgba(15, 23, 42, .8);
    }
    .rocket-points .v-icon {
        color: rgb(var(--v-theme-primary));
        margin-top: 1px;
    }
    .rocket-visual {
        margin: 0;
        padding: 20px 16px 12px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(54, 81, 212, .06) 0%, rgba(14, 165, 233, .06) 100%);
        border: 1px solid rgba(54, 81, 212, .12);
    }
    .rocket-visual figcaption {
        margin-top: 8px;
        text-align: center;
        font-size: .75rem;
        letter-spacing: .06em;
        text-transform: uppercase;
        color: rgba(15, 23, 42, .5);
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
