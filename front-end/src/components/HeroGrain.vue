<template>
    <svg viewBox="-50 -50 100 100" class="hero-grain" role="img" aria-label="Finocyl grain burning, cross-section">
        <defs>
            <radialGradient id="heroGrainFill" cx="0" cy="0" r="0.5">
                <stop offset="0%" stop-color="#FFB547" />
                <stop offset="100%" stop-color="#F26B1D" />
            </radialGradient>
            <clipPath id="heroGrainClip">
                <circle cx="0" cy="0" :r="frame.grainRadius" />
            </clipPath>
        </defs>
        <circle class="hero-grain__casing" cx="0" cy="0" :r="section.outerRadius + 4" />
        <circle class="hero-grain__chamber" cx="0" cy="0" :r="section.outerRadius" />
        <g clip-path="url(#heroGrainClip)">
            <circle fill="url(#heroGrainFill)" cx="0" cy="0" :r="section.outerRadius" />
            <!-- flame front: the port a little wider, drawn below the port itself -->
            <template v-for="(port, index) in front.ports" :key="`front-${index}`">
                <circle v-if="port.circle" class="hero-grain__front" :cx="port.circle.cx" :cy="port.circle.cy" :r="port.circle.r" />
                <path v-else class="hero-grain__front" :d="port.path" :style="{ strokeWidth: port.strokeWidth }" />
            </template>
            <template v-for="(port, index) in frame.ports" :key="index">
                <circle v-if="port.circle" class="hero-grain__port" :cx="port.circle.cx" :cy="port.circle.cy" :r="port.circle.r" />
                <path v-else class="hero-grain__port" :d="port.path" :style="{ strokeWidth: port.strokeWidth }" />
            </template>
        </g>
    </svg>
</template>

<script>
import { buildGrainSection, burnCrossSection, computeWebThickness } from '@/modules/grainGeometry.mjs'
import { createBurnLoop } from '@/modules/burnAnimation.mjs'
import { FINOCYL } from '@/modules/grainsConstants.mjs'

const SECTION = buildGrainSection(FINOCYL, { outerDiameter: 84, innerDiameter: 30, finWidth: 5, finDiameter: 64, finCount: 6 })
const WEB = computeWebThickness(SECTION)

// decorative burning finocyl grain of the home page hero
export default {
    name: 'HeroGrain',
    data() {
        return {
            section: SECTION,
            progress: 0.35
        }
    },
    computed: {
        burnt() {
            return this.progress * WEB
        },
        frame() {
            return burnCrossSection(this.section, this.burnt)
        },
        front() {
            return burnCrossSection(this.section, Math.min(this.burnt + 1.6, WEB))
        }
    },
    created() {
        this.loop = createBurnLoop(progress => { this.progress = progress })
    },
    mounted() {
        if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.loop.start()
        }
    },
    beforeUnmount() {
        this.loop.stop()
    }
}
</script>

<style scoped>
.hero-grain {
    width: 100%;
    height: 100%;
    overflow: visible;
    filter: drop-shadow(0 0 28px rgba(242, 107, 29, .35));
}
.hero-grain__casing {
    fill: none;
    stroke: rgba(255, 255, 255, .22);
    stroke-width: 1;
    stroke-dasharray: 2 2;
}
.hero-grain__chamber {
    fill: #0E1640;
    stroke: rgba(255, 255, 255, .55);
    stroke-width: .8;
}
.hero-grain__front {
    fill: #FFF3C4;
    stroke: #FFF3C4;
    stroke-linejoin: round;
}
.hero-grain__port {
    fill: #0E1640;
    stroke: #0E1640;
    stroke-linejoin: round;
}
</style>
