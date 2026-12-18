<template>
    <div class="home">
        <section class="hero">
            <div class="hero-stars" aria-hidden="true" />
            <div class="hero-meteor" aria-hidden="true" />
            <div class="hero-inner">
                <div class="hero-text">
                    <div class="hero-chip">
                        <v-icon size="16">mdi-rocket-launch</v-icon>
                        {{ $t('home.chip') }}
                    </div>
                    <i18n-t scope="global" keypath="home.title" tag="h1">
                        <template #highlight><span class="hero-highlight">{{ $t('home.titleHighlight') }}</span></template>
                    </i18n-t>
                    <p class="hero-subtitle">{{ $t('home.subtitle') }}</p>
                    <div class="hero-actions">
                        <v-btn id="btnDesignRocket" :to="'/rocketDesign'" color="accent" variant="flat" size="large" prepend-icon="mdi-rocket-outline">
                            {{ $t('home.designRocket') }}
                        </v-btn>
                        <v-btn id="btnTryIt" :to="'/motorDesign'" variant="outlined" size="large" class="hero-btn-ghost" :prepend-icon="nozzleIcon">
                            {{ $t('home.designMotor') }}
                        </v-btn>
                    </div>
                </div>
                <div class="hero-visual" aria-hidden="true">
                    <div class="hero-visual-glow" />
                    <hero-grain class="hero-grain-svg" />
                    <div class="hero-visual-caption">{{ $t('home.grainCaption') }}</div>
                </div>
            </div>
            <div class="hero-stats">
                <div><b>{{ $t('home.stats.apogee') }}</b><span>{{ $t('home.stats.apogeeLabel') }}</span></div>
                <div><b>7</b><span>{{ $t('home.stats.grains') }}</span></div>
                <div><b>{{ $t('home.stats.any') }}</b><span>{{ $t('home.stats.anyLabel') }}</span></div>
                <div><b>100%</b><span>{{ $t('home.stats.free') }}</span></div>
            </div>
        </section>

        <section id="homeWorkflow" class="meteor-page workflow-section">
            <div class="section-head">
                <div class="meteor-eyebrow">{{ $t('home.workflow.eyebrow') }}</div>
                <h2>{{ $t('home.workflow.title') }}</h2>
            </div>
            <ol class="workflow">
                <li v-for="(step, index) in workflowSteps" :key="step.key" class="workflow-step">
                    <router-link :to="step.to" class="workflow-link">
                        <div class="workflow-top">
                            <div class="workflow-icon"><v-icon :icon="step.icon" /></div>
                            <span class="workflow-number">{{ index + 1 }}</span>
                        </div>
                        <h3>{{ $t(`home.workflow.steps.${step.key}.title`) }}</h3>
                        <p>{{ $t(`home.workflow.steps.${step.key}.text`) }}</p>
                    </router-link>
                </li>
            </ol>
        </section>

        <section id="homeRocket" class="meteor-page pt-0 rocket-section">
            <div class="rocket-card">
                <div class="rocket-body">
                    <div class="meteor-eyebrow">{{ $t('home.rocket.eyebrow') }}</div>
                    <h2>{{ $t('home.rocket.title') }}</h2>
                    <p>{{ $t('home.rocket.text') }}</p>
                    <ul class="rocket-points">
                        <li v-for="point in rocketPoints" :key="point.key">
                            <v-icon size="20">{{ point.icon }}</v-icon>
                            <span>{{ $t(`home.rocket.points.${point.key}`, { max: maxComparedSimulations }) }}</span>
                        </li>
                    </ul>
                    <div class="rocket-actions">
                        <v-btn :to="'/rocketDesign'" color="primary" variant="flat" prepend-icon="mdi-rocket-outline">
                            {{ $t('home.designRocket') }}
                        </v-btn>
                        <v-btn id="btnRocketDemo" :to="'/rocket-demo'" color="primary" variant="outlined" prepend-icon="mdi-play">
                            {{ $t('home.rocket.viewDemo') }}
                        </v-btn>
                    </div>
                </div>
                <figure class="rocket-visual">
                    <hero-rocket />
                    <figcaption>{{ $t('home.rocket.caption') }}</figcaption>
                </figure>
            </div>
        </section>

        <section id="homeCommercialMotors" class="meteor-page pt-0 commercial-section">
            <div class="commercial-card">
                <div class="commercial-icon"><v-icon size="30">mdi-store-search-outline</v-icon></div>
                <div class="commercial-body">
                    <div class="meteor-eyebrow">{{ $t('home.commercial.eyebrow') }}</div>
                    <h2>{{ $t('home.commercial.title') }}</h2>
                    <p>{{ $t('home.commercial.text') }}</p>
                    <ul class="commercial-points">
                        <li v-for="point in commercialPoints" :key="point.key">
                            <v-icon size="20">{{ point.icon }}</v-icon>
                            <span>{{ $t(`home.commercial.points.${point.key}`) }}</span>
                        </li>
                    </ul>
                    <v-btn id="btnCommercialMotors" :to="'/rocketDesign'" color="accent" variant="flat" class="mt-5" prepend-icon="mdi-store-search-outline">
                        {{ $t('home.commercial.choose') }}
                    </v-btn>
                </div>
            </div>
        </section>

        <section id="homeMotor" class="meteor-page pt-0">
            <div class="section-head section-head--actions">
                <div>
                    <div class="meteor-eyebrow">{{ $t('home.motor.eyebrow') }}</div>
                    <h2>{{ $t('home.motor.title') }}</h2>
                </div>
                <div class="section-actions">
                    <v-btn :to="'/motorDesign'" color="accent" variant="flat" :prepend-icon="nozzleIcon">{{ $t('home.designMotor') }}</v-btn>
                    <v-btn id="btnMotorDemo" :to="'/demo'" color="primary" variant="outlined" prepend-icon="mdi-play">{{ $t('home.motor.viewDemo') }}</v-btn>
                </div>
            </div>
            <div class="features">
                <div v-for="feature in motorFeatures" :key="feature.key" class="feature">
                    <div class="feature-icon feature-icon--motor"><v-icon :icon="feature.icon" /></div>
                    <h3>{{ $t(`home.features.${feature.key}.title`) }}</h3>
                    <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                    <p v-html="$t(`home.features.${feature.key}.text`)" />
                </div>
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
                        <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                        <span v-html="$t('home.revival.access')" />
                    </p>
                </div>
                <div class="revival-actions">
                    <v-btn color="primary" variant="flat" href="mailto:meteor@open-sky.fr?subject=METEOR" append-icon="mdi-email-edit-outline">{{ $t('common.contact') }}</v-btn>
                </div>
            </div>
        </section>

        <section class="meteor-page pt-0">
            <div class="section-head">
                <div class="meteor-eyebrow">{{ $t('home.why') }}</div>
                <h2>{{ $t('home.whyTitle') }}</h2>
            </div>
            <div class="features">
                <div v-for="feature in commonFeatures" :key="feature.key" class="feature">
                    <div class="feature-icon"><v-icon :icon="feature.icon" /></div>
                    <h3>{{ $t(`home.common.${feature.key}.title`) }}</h3>
                    <p>{{ $t(`home.common.${feature.key}.text`) }}</p>
                </div>
            </div>
        </section>

        <section class="band">
            <div class="meteor-page">
                <div class="meteor-eyebrow">{{ $t('news.releaseNotes') }}</div>
                <h2 class="mb-6">{{ $t('news.whatsNew') }}</h2>
                <news-content />
            </div>
        </section>

        <section class="meteor-page">
            <div class="about">
                <div class="about-icon"><v-icon size="34">mdi-function-variant</v-icon></div>
                <div>
                    <div class="meteor-eyebrow">{{ $t('home.about.eyebrow') }}</div>
                    <h2>{{ $t('home.about.title') }}</h2>
                    <ul>
                        <li>{{ $t('home.about.rocketModel') }}</li>
                        <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                        <li v-html="$t('home.about.motorsData')" />
                        <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                        <li v-html="$t('home.about.motorModel')" />
                        <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                        <li v-html="$t('home.about.shapedGrains')" />
                        <li>{{ $t('home.about.anyPropellant') }}</li>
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
import { MAX_COMPARED_SIMULATIONS } from '@/modules/simulationComparison.mjs'

// nozzle profile, same icon as the "Motor design" menu
const NOZZLE_ICON = 'svg:M1,7H7L9.5,10.8H10L14,7.5V16.5L10,13.2H9.5L7,17H1Z'

export default {
    name: 'HomePage',
    components: { NewsContent, HeroGrain, HeroRocket },
    data() {
        return {
            nozzleIcon: NOZZLE_ICON,
            maxComparedSimulations: MAX_COMPARED_SIMULATIONS,
            // texts in the home.workflow.steps messages
            workflowSteps: [
                { key: 'rocket', icon: 'mdi-rocket-outline', to: '/rocketDesign' },
                { key: 'motor', icon: 'mdi-fire', to: '/rocketDesign' },
                { key: 'flight', icon: 'mdi-parachute', to: '/rocket-demo' }
            ],
            // texts in the home.features messages
            motorFeatures: [
                { key: 'reliable', icon: 'mdi-calculator-variant-outline' },
                { key: 'propellant', icon: 'mdi-flask-outline' },
                { key: 'grains', icon: 'mdi-star-four-points-outline' },
                { key: 'nozzle', icon: NOZZLE_ICON },
                { key: 'dimensioning', icon: 'mdi-ruler-square-compass' },
                { key: 'advanced', icon: 'mdi-tune-variant' }
            ],
            // texts in the home.rocket.points messages
            rocketPoints: [
                { key: 'stability', icon: 'mdi-scale-balance' },
                { key: 'flight', icon: 'mdi-chart-bell-curve' },
                { key: 'comparison', icon: 'mdi-compare-horizontal' },
                { key: 'qualified', icon: 'mdi-check-decagram-outline' }
            ],
            // texts in the home.commercial.points messages
            commercialPoints: [
                { key: 'catalog', icon: 'mdi-factory' },
                { key: 'search', icon: 'mdi-magnify' },
                { key: 'available', icon: 'mdi-cart-outline' },
                { key: 'eng', icon: 'mdi-file-upload-outline' }
            ],
            // texts in the home.common messages
            commonFeatures: [
                { key: 'free', icon: 'mdi-gift-outline' },
                { key: 'easy', icon: 'mdi-gesture-tap' },
                { key: 'save', icon: 'mdi-content-save-outline' }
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
        grid-template-columns: repeat(2, 1fr);
        gap: 16px 12px;
    }
    @media (min-width: 960px) {
        .hero-stats {
            grid-template-columns: repeat(4, 1fr);
        }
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

    /* From motor to flight */
    .workflow-section {
        padding-bottom: 32px !important;
    }
    .workflow {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
    }
    @media (min-width: 760px) {
        .workflow {
            grid-template-columns: repeat(3, 1fr);
        }
    }
    .workflow-link {
        display: block;
        height: 100%;
        padding: 22px;
        border-radius: var(--meteor-radius);
        background: #fff;
        border: 1px solid var(--meteor-border);
        box-shadow: var(--meteor-shadow);
        color: inherit;
        text-decoration: none;
        transition: transform .2s, box-shadow .2s, border-color .2s;
    }
    .workflow-link:hover {
        transform: translateY(-2px);
        border-color: rgba(242, 107, 29, .45);
        box-shadow: 0 12px 28px rgba(15, 23, 42, .10);
    }
    .workflow-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
    }
    .workflow-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        background: linear-gradient(135deg, #3651D4 0%, #0EA5E9 100%);
    }
    .workflow-step:nth-child(2) .workflow-icon {
        background: linear-gradient(135deg, #FFB547 0%, #F26B1D 100%);
    }
    .workflow-step:nth-child(3) .workflow-icon {
        background: linear-gradient(135deg, #0B1230 0%, #3651D4 100%);
    }
    .workflow-number {
        font-family: var(--v-font-heading);
        font-size: 2rem;
        font-weight: 700;
        line-height: 1;
        color: rgba(15, 23, 42, .12);
    }
    .workflow-link h3 {
        font-size: 1.05rem;
        margin-bottom: 6px;
        color: #0F172A;
    }
    .workflow-link p {
        margin: 0;
        font-size: .92rem;
        line-height: 1.55;
        color: rgba(15, 23, 42, .7);
    }

    /* AI revival announcement */
    .revival-section {
        padding-top: 0 !important;
        padding-bottom: 32px !important;
    }
    .revival-card {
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
    .rocket-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 20px;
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

    /* Commercial motors */
    .commercial-section {
        padding-bottom: 32px !important;
    }
    .commercial-card {
        display: flex;
        flex-wrap: wrap;
        gap: 20px 28px;
        padding: 28px;
        border-radius: 18px;
        background: linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%);
        border: 1px solid rgba(242, 107, 29, .25);
        box-shadow: 0 10px 30px rgba(242, 107, 29, .08);
    }
    @media (min-width: 960px) {
        .commercial-card {
            padding: 36px;
        }
    }
    .commercial-icon {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        background: linear-gradient(135deg, #FFB547 0%, #F26B1D 100%);
        flex-shrink: 0;
    }
    .commercial-body {
        flex: 1 1 380px;
    }
    .commercial-body h2 {
        margin: 6px 0 10px;
    }
    .commercial-body p {
        color: rgba(15, 23, 42, .75);
        line-height: 1.6;
        max-width: 760px;
    }
    .commercial-points {
        list-style: none;
        padding: 0;
        margin: 16px 0 0;
        display: grid;
        grid-template-columns: 1fr;
        gap: 8px 24px;
        max-width: 760px;
    }
    @media (min-width: 760px) {
        .commercial-points {
            grid-template-columns: repeat(2, 1fr);
        }
    }
    .commercial-points li {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        line-height: 1.5;
        color: rgba(15, 23, 42, .8);
    }
    .commercial-points .v-icon {
        color: var(--meteor-accent);
        margin-top: 1px;
    }

    /* Features */
    .section-head {
        margin-bottom: 28px;
    }
    .section-head--actions {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px 24px;
    }
    .section-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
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
    .feature-icon--motor {
        color: var(--meteor-accent);
        background: rgba(242, 107, 29, .10);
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

    /* News */
    .band {
        background: #fff;
        border-top: 1px solid var(--meteor-border);
        border-bottom: 1px solid var(--meteor-border);
    }
    .band :deep(.news-timeline) {
        margin: 0;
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
