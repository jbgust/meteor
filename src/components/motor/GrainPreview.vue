<template>
    <div class="grain-preview text-center my-4" id="grainPreview">
        <div v-if="section" class="d-flex justify-center align-center flex-wrap">
            <figure class="mx-3">
                <svg :viewBox="crossSectionViewBox" class="grain-preview__svg" role="img" :aria-label="`${grainLabel} cross-section`">
                    <defs>
                        <clipPath :id="clipId">
                            <circle cx="0" cy="0" :r="grainOuterRadius"/>
                        </clipPath>
                    </defs>
                    <circle v-if="section.chamberRadius" class="grain-preview__chamber" cx="0" cy="0" :r="section.chamberRadius"/>
                    <g v-if="!burntOut" :clip-path="`url(#${clipId})`">
                        <template v-for="(layer, index) in section.layers" :key="index">
                            <template v-if="layer.fill === 'port'">
                                <!-- A port grows by the burnt web x: a circle gets r + x, a polygon a stroke of width 2x
                                     with round joins (= offset by x) -->
                                <circle v-if="layer.circle" class="grain-preview__port"
                                        :cx="layer.circle.cx" :cy="layer.circle.cy" :r="layer.circle.r + (layer.burns ? burnt : 0)"/>
                                <path v-else class="grain-preview__port" v-bind="burnStroke(layer)" :d="toPath(layer.points)"/>
                            </template>
                            <template v-else>
                                <circle v-if="layer.circle" class="grain-preview__grain"
                                        :cx="layer.circle.cx" :cy="layer.circle.cy" :r="erodedRadius(layer, index)"/>
                                <path v-else class="grain-preview__grain" :d="toPath(layer.points)"/>
                            </template>
                        </template>
                    </g>
                    <circle class="grain-preview__outline" cx="0" cy="0" :r="section.outerRadius"/>
                </svg>
                <figcaption class="text-caption text-medium-emphasis">Cross-section</figcaption>
            </figure>
            <figure v-if="section.sideView" class="mx-3">
                <svg :viewBox="sideViewBox" class="grain-preview__svg grain-preview__svg--side" :style="sideViewStyle" role="img" aria-label="End burner longitudinal section">
                    <defs>
                        <clipPath :id="`${clipId}-side`">
                            <rect :x="0" :y="-section.sideView.radius" :width="Math.max(section.sideView.length - burnt, 0)" :height="section.sideView.radius * 2"/>
                        </clipPath>
                    </defs>
                    <g v-if="!burntOut" :clip-path="`url(#${clipId}-side)`">
                        <rect class="grain-preview__grain" :x="0" :y="-section.sideView.radius" :width="section.sideView.length" :height="section.sideView.radius * 2"/>
                        <rect v-if="section.sideView.holeRadius > 0 && section.sideView.holeDepth > 0" class="grain-preview__port"
                              v-bind="burnStroke({ burns: true })"
                              :x="section.sideView.length - section.sideView.holeDepth" :y="-section.sideView.holeRadius"
                              :width="section.sideView.holeDepth" :height="section.sideView.holeRadius * 2"/>
                    </g>
                    <rect class="grain-preview__outline" :x="0" :y="-section.sideView.radius" :width="section.sideView.length" :height="section.sideView.radius * 2"/>
                </svg>
                <figcaption class="text-caption text-medium-emphasis">Side cut (nozzle side →)</figcaption>
            </figure>
        </div>
        <div v-if="section && web > 0" class="d-flex justify-center align-center text-caption text-medium-emphasis">
            <v-btn :icon="playing ? 'mdi-pause' : 'mdi-play'" size="x-small" variant="text" density="comfortable"
                   id="grainBurnToggle" :aria-label="playing ? 'Pause burn animation' : 'Play burn animation'" @click="togglePlay"/>
            <span id="grainBurnProgress">Web burnt: {{ burnt.toFixed(1) }} / {{ web.toFixed(1) }} {{ lengthUnit }} ({{ Math.round(progress * 100) }}%)</span>
        </div>
        <div v-else-if="section" class="text-caption text-medium-emphasis">
            No exposed surface in the cross-section: nothing to animate.
        </div>
        <div v-else-if="modelValue.grainType" class="text-caption text-medium-emphasis">
            Fill in the grain dimensions to see its shape.
        </div>
        <div v-if="section && section.chamberRadius" class="text-caption text-medium-emphasis">
            Dashed line: combustion chamber
        </div>
        <div v-for="warning in warnings" :key="warning" class="text-caption text-warning">
            <v-icon size="small" color="warning">mdi-alert</v-icon> {{ warning }}
        </div>
    </div>
</template>

<script>
import { buildGrainSection, computeWebThickness, pointsToPath } from '@/modules/grainGeometry.mjs'

let instanceCount = 0

// Loop timing (ms): unburnt shape, burn, burnt-out pause.
const HOLD_START = 700
const BURN_DURATION = 3500
const HOLD_END = 900
const LOOP_DURATION = HOLD_START + BURN_DURATION + HOLD_END

export default {
    name: 'GrainPreview',
    props: {
        modelValue: Object,
        units: Object
    },
    data() {
        return {
            clipId: `grain-preview-clip-${instanceCount++}`,
            progress: 0,
            playing: !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
            frameId: null,
            elapsed: 0,
            lastTimestamp: null
        }
    },
    computed: {
        section() {
            if (!this.modelValue) return null
            return buildGrainSection(this.modelValue.grainType, this.modelValue.grainConfig, this.modelValue.chamberInnerDiameter)
        },
        web() {
            return computeWebThickness(this.section)
        },
        burnt() {
            return this.web * this.progress
        },
        burntOut() {
            // hide leftovers of anti-aliasing where burning fronts meet
            return this.web > 0 && this.progress >= 1
        },
        grainOuterRadius() {
            const radius = this.section.outerRadius
            return this.section.outerBurns ? Math.max(radius - this.burnt, 0) : radius
        },
        lengthUnit() {
            return this.units ? this.units.lengthUnit : ''
        },
        warnings() {
            return this.section ? this.section.warnings : []
        },
        grainLabel() {
            return (this.modelValue.grainType || '').replace(/_/g, ' ').toLowerCase()
        },
        crossSectionViewBox() {
            const size = this.section.viewRadius * 1.05
            return `${-size} ${-size} ${size * 2} ${size * 2}`
        },
        sideViewBounds() {
            const { length, radius } = this.section.sideView
            const margin = Math.max(length, radius * 2) * 0.05
            return { x: -margin, y: -radius - margin, width: length + margin * 2, height: radius * 2 + margin * 2 }
        },
        sideViewBox() {
            const { x, y, width, height } = this.sideViewBounds
            return `${x} ${y} ${width} ${height}`
        },
        sideViewStyle() {
            // Keep the real length/diameter ratio within a 260x180 box, without empty bands.
            const { width, height } = this.sideViewBounds
            const scale = Math.min(260 / width, 180 / height)
            return { width: `${width * scale}px`, height: `${height * scale}px` }
        }
    },
    watch: {
        // Restart from the unburnt shape whenever the geometry changes.
        web() {
            this.elapsed = 0
            this.progress = 0
            this.updateLoop()
        },
        playing() {
            this.updateLoop()
        }
    },
    mounted() {
        this.updateLoop()
    },
    beforeUnmount() {
        this.stop()
    },
    methods: {
        burnStroke(layer) {
            const width = layer.burns ? this.burnt * 2 : 0
            return { 'stroke-width': width, 'stroke-linejoin': 'round' }
        },
        erodedRadius(layer, index) {
            // The first layer is the grain outline (handled by the clip); a grain drawn on top of a port (the rod) burns from outside.
            if (index === 0 || !layer.burns) return layer.circle.r
            return Math.max(layer.circle.r - this.burnt, 0)
        },
        toPath(points) {
            return pointsToPath(points)
        },
        togglePlay() {
            this.playing = !this.playing
        },
        updateLoop() {
            if (this.playing && this.web > 0) {
                if (this.frameId === null) {
                    this.lastTimestamp = null
                    this.frameId = requestAnimationFrame(this.tick)
                }
            } else {
                this.stop()
            }
        },
        stop() {
            if (this.frameId !== null) {
                cancelAnimationFrame(this.frameId)
                this.frameId = null
            }
        },
        tick(timestamp) {
            if (this.lastTimestamp !== null) {
                this.elapsed = (this.elapsed + timestamp - this.lastTimestamp) % LOOP_DURATION
            }
            this.lastTimestamp = timestamp
            const burnTime = Math.min(Math.max(this.elapsed - HOLD_START, 0), BURN_DURATION)
            this.progress = burnTime / BURN_DURATION
            this.frameId = requestAnimationFrame(this.tick)
        }
    }
}
</script>

<style scoped>
.grain-preview figure {
    margin: 0;
}

.grain-preview__svg {
    width: 180px;
    height: 180px;
    overflow: visible;
}

.grain-preview__grain {
    fill: #4fc3f7;
    stroke: none;
}

.grain-preview__port {
    fill: rgb(var(--v-theme-surface));
    stroke: rgb(var(--v-theme-surface));
}

.grain-preview__outline {
    fill: none;
    stroke: rgb(var(--v-theme-on-surface));
    stroke-width: 1.5;
    vector-effect: non-scaling-stroke;
}

.grain-preview__chamber {
    fill: none;
    stroke: rgb(var(--v-theme-on-surface));
    stroke-opacity: 0.5;
    stroke-width: 1;
    stroke-dasharray: 4 3;
    vector-effect: non-scaling-stroke;
}
</style>
