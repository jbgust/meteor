<template>
    <div v-if="section || modelValue.grainType" id="grainPreview" class="grain-preview text-center my-4">
        <div v-if="section" class="d-flex justify-center align-center flex-wrap">
            <figure class="mx-3">
                <svg :viewBox="crossSectionViewBox" class="grain-preview__svg" role="img" :aria-label="$t('preview.crossSectionAria', { grain: grainLabel })">
                    <defs>
                        <clipPath :id="clipId">
                            <circle cx="0" cy="0" :r="crossSection.grainRadius" />
                        </clipPath>
                    </defs>
                    <circle v-if="section.chamberRadius" class="grain-preview__chamber" cx="0" cy="0" :r="section.chamberRadius" />
                    <g v-if="!burntOut" :clip-path="`url(#${clipId})`">
                        <circle class="grain-preview__grain" cx="0" cy="0" :r="section.outerRadius" />
                        <template v-for="(port, index) in crossSection.ports" :key="index">
                            <circle v-if="port.circle" class="grain-preview__port" :cx="port.circle.cx" :cy="port.circle.cy" :r="port.circle.r" />
                            <path v-else class="grain-preview__port" :d="port.path" :style="{ strokeWidth: port.strokeWidth }" />
                        </template>
                        <circle v-for="(island, index) in crossSection.islands" :key="`island-${index}`"
                                class="grain-preview__grain" :cx="island.cx" :cy="island.cy" :r="island.r" />
                    </g>
                    <circle class="grain-preview__outline" cx="0" cy="0" :r="section.outerRadius" />
                </svg>
                <figcaption class="text-body-small text-medium-emphasis">{{ $t('preview.crossSection') }}</figcaption>
            </figure>
            <figure v-if="sideView" class="mx-3">
                <svg :viewBox="sideViewBox" class="grain-preview__svg" :style="sideViewStyle" role="img" :aria-label="$t('preview.sideAria')">
                    <defs>
                        <clipPath :id="`${clipId}-side`">
                            <rect x="0" :y="-sideView.radius" :width="sideView.grainLength" :height="sideView.radius * 2" />
                        </clipPath>
                    </defs>
                    <g v-if="!burntOut" :clip-path="`url(#${clipId}-side)`">
                        <rect class="grain-preview__grain" x="0" :y="-sideView.radius" :width="section.sideView.length" :height="sideView.radius * 2" />
                        <rect v-if="sideView.hole" class="grain-preview__port" :x="sideView.hole.x" :y="sideView.hole.y"
                              :width="sideView.hole.width" :height="sideView.hole.height" :style="{ strokeWidth: sideView.hole.strokeWidth }" />
                    </g>
                    <rect class="grain-preview__outline" x="0" :y="-sideView.radius" :width="section.sideView.length" :height="sideView.radius * 2" />
                </svg>
                <figcaption class="text-body-small text-medium-emphasis">{{ $t('preview.sideCut') }}</figcaption>
            </figure>
        </div>
        <div v-if="section && web > 0" class="d-flex justify-center align-center text-body-small text-medium-emphasis">
            <v-btn id="grainBurnToggle" :icon="playing ? 'mdi-pause' : 'mdi-play'" size="x-small" variant="text"
                   density="comfortable" :aria-label="playing ? $t('preview.pause') : $t('preview.play')" @click="playing = !playing" />
            <span id="grainBurnProgress">{{ $t('preview.webBurnt', { burnt: burnt.toFixed(1), web: web.toFixed(1), unit: lengthUnit, percent: Math.round(progress * 100) }) }}</span>
        </div>
        <div v-else-if="section" class="text-body-small text-medium-emphasis">
            {{ $t('preview.noExposedSurface') }}
        </div>
        <div v-else-if="modelValue.grainType" class="text-body-small text-medium-emphasis">
            {{ $t('preview.fillDimensions') }}
        </div>
        <div v-if="section && section.chamberRadius" class="text-body-small text-medium-emphasis">
            {{ $t('preview.chamberLine') }}
        </div>
        <div v-for="warning in warnings" :key="warning" class="text-body-small text-warning">
            <v-icon size="small" color="warning">mdi-alert</v-icon> {{ warning }}
        </div>
    </div>
</template>

<script>
import { buildGrainSection, burnCrossSection, burnSideView, computeWebThickness } from '@/modules/grainGeometry.mjs'
import { createBurnLoop } from '@/modules/burnAnimation.mjs'

let instanceCount = 0

const SIDE_VIEW_MAX = { width: 260, height: 180 }

// messages of grainGeometry.mjs -> keys of preview.warnings
const WARNING_KEYS = {
    'Core diameter must be smaller than outer diameter': 'coreTooLarge',
    'Fin diameter must be smaller than outer diameter': 'finTooLarge',
    'Star diameter must be smaller than outer diameter': 'starTooLarge',
    'Hole diameter must be smaller than outer diameter': 'holeTooLarge',
    'Hole depth is longer than the segment': 'holeTooDeep',
    'Core (diameter + offset) goes past the outer diameter': 'coreOffsetTooLarge',
    'Slot depth is larger than outer diameter': 'slotTooDeep',
    'Tube inner diameter must be smaller than tube outer diameter': 'tubeInnerTooLarge',
    'Rod diameter must be smaller than tube inner diameter': 'rodTooLarge',
    'Grain is larger than the combustion chamber': 'grainTooLarge'
}

export default {
    name: 'GrainPreview',
    props: {
        modelValue: { type: Object, required: true },
        units: { type: Object, required: true }
    },
    data() {
        return {
            clipId: `grain-preview-clip-${instanceCount++}`,
            progress: 0,
            playing: !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        }
    },
    computed: {
        section() {
            if (!this.modelValue) return null
            const { grainType, grainConfig, chamberInnerDiameter } = this.modelValue
            return buildGrainSection(grainType, grainConfig, chamberInnerDiameter)
        },
        web() {
            return computeWebThickness(this.section)
        },
        burnt() {
            return this.web * this.progress
        },
        burntOut() {
            // hides anti-aliasing leftovers where burning fronts meet
            return this.web > 0 && this.progress >= 1
        },
        crossSection() {
            return burnCrossSection(this.section, this.burnt)
        },
        sideView() {
            return this.section.sideView ? burnSideView(this.section.sideView, this.burnt) : null
        },
        lengthUnit() {
            return this.units?.lengthUnit ?? ''
        },
        warnings() {
            // the geometry module gives English messages: shown in the current language
            return (this.section?.warnings ?? []).map(warning =>
                WARNING_KEYS[warning] ? this.$t(`preview.warnings.${WARNING_KEYS[warning]}`) : warning)
        },
        grainLabel() {
            return this.modelValue.grainType ? this.$t(`grain.types.${this.modelValue.grainType}`) : ''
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
            // real length/diameter ratio, as large as the box allows
            const { width, height } = this.sideViewBounds
            const scale = Math.min(SIDE_VIEW_MAX.width / width, SIDE_VIEW_MAX.height / height)
            return { width: `${width * scale}px`, height: `${height * scale}px` }
        }
    },
    watch: {
        // restart from the unburnt shape whenever the geometry changes
        web() {
            this.loop.restart()
            this.syncLoop()
        },
        playing() {
            this.syncLoop()
        }
    },
    created() {
        this.loop = createBurnLoop(progress => { this.progress = progress })
    },
    mounted() {
        this.syncLoop()
    },
    beforeUnmount() {
        this.loop.stop()
    },
    methods: {
        syncLoop() {
            if (this.playing && this.web > 0) {
                this.loop.start()
            } else {
                this.loop.stop()
            }
        }
    }
}
</script>

<style scoped>
.grain-preview {
    background: rgb(var(--v-theme-background));
    border-radius: 14px;
    padding: 16px 12px 12px;
}

.grain-preview figure {
    margin: 0;
}

.grain-preview__svg {
    width: 180px;
    height: 180px;
    overflow: visible;
}

.grain-preview__grain {
    fill: #F7924A;
    stroke: none;
}

/* polygons get an inline stroke-width: it offsets them by the burnt web */
.grain-preview__port {
    fill: rgb(var(--v-theme-background));
    stroke: rgb(var(--v-theme-background));
    stroke-width: 0;
    stroke-linejoin: round;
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
