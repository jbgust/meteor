<template>
    <svg id="homeRocketProfile" class="hero-rocket" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet" role="img">
        <title>{{ $t('home.rocket.caption') }}</title>
        <line :x1="-margin" y1="0" :x2="profile.totalLength + margin" y2="0" class="hero-rocket__axis" />
        <path :d="svgPath(profile.nose)" class="hero-rocket__part" />
        <rect v-bind="profile.body" class="hero-rocket__part" />
        <rect v-bind="profile.motor" class="hero-rocket__motor" />
        <path v-for="(fin, index) in profile.fins" :key="index" :d="svgPath(fin)" class="hero-rocket__part" />
        <g id="homeCgMarker">
            <circle :cx="stability.liftoffCg" cy="0" :r="markerSize" class="hero-rocket__cg" />
            <path :d="cgCross" class="hero-rocket__cg-cross" />
        </g>
        <g id="homeCpMarker">
            <circle :cx="stability.cp" cy="0" :r="markerSize" class="hero-rocket__cp" />
            <circle :cx="stability.cp" cy="0" :r="markerSize / 3" class="hero-rocket__cp-dot" />
        </g>
        <g class="hero-rocket__dimension">
            <line x1="0" :y1="dimensionY" :x2="profile.totalLength" :y2="dimensionY" />
            <line x1="0" :y1="dimensionY - markerSize" x2="0" :y2="dimensionY + markerSize" />
            <line :x1="profile.totalLength" :y1="dimensionY - markerSize" :x2="profile.totalLength" :y2="dimensionY + markerSize" />
            <text :x="profile.totalLength / 2" :y="dimensionY - markerSize / 2" :font-size="markerSize * 2">{{ profile.totalLength }} mm</text>
        </g>
    </svg>
</template>

<script>
import { demoRocket, demoRocketResult } from '@/modules/dataRocketDemo.mjs'
import { pointsToSvgPath, rocketProfile } from '@/modules/rocketDesign.mjs'

/**
 * Side view of Horizon, the rocket of the demo, drawn as in the rocket design screen.
 */
export default {
    name: 'HeroRocket',
    data() {
        return {
            profile: rocketProfile(demoRocket),
            stability: demoRocketResult.stability,
            margin: 10
        }
    },
    computed: {
        markerSize() {
            return this.profile.totalLength / 90
        },
        dimensionY() {
            return this.profile.maxHalfHeight + this.markerSize * 3
        },
        viewBox() {
            const top = this.profile.maxHalfHeight + this.markerSize * 2
            const bottom = this.dimensionY + this.markerSize * 2
            return `${-this.margin} ${-top} ${this.profile.totalLength + 2 * this.margin} ${top + bottom}`
        },
        cgCross() {
            const x = this.stability.liftoffCg
            const r = this.markerSize
            return `M${x - r},0 L${x + r},0 M${x},${-r} L${x},${r}`
        }
    },
    methods: {
        svgPath(points) {
            return pointsToSvgPath(points)
        }
    }
}
</script>

<style scoped>
.hero-rocket {
    display: block;
    width: 100%;
}
.hero-rocket__part {
    fill: rgba(54, 81, 212, 0.12);
    stroke: rgb(var(--v-theme-primary));
    stroke-width: 1.5;
    vector-effect: non-scaling-stroke;
}
.hero-rocket__motor {
    fill: rgba(242, 107, 29, 0.18);
    stroke: rgb(var(--v-theme-accent));
    stroke-dasharray: 4 2;
    vector-effect: non-scaling-stroke;
}
.hero-rocket__axis {
    stroke: #94A3B8;
    stroke-dasharray: 6 4;
    vector-effect: non-scaling-stroke;
}
.hero-rocket__cg {
    fill: #fff;
    stroke: #1D4ED8;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
}
.hero-rocket__cg-cross {
    stroke: #1D4ED8;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
}
.hero-rocket__cp {
    fill: #fff;
    stroke: #DC2626;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
}
.hero-rocket__cp-dot {
    fill: #DC2626;
}
.hero-rocket__dimension line {
    stroke: #64748B;
    vector-effect: non-scaling-stroke;
}
.hero-rocket__dimension text {
    fill: #475569;
    text-anchor: middle;
}
</style>
