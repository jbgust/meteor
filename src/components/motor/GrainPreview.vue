<template>
    <div class="grain-preview text-center my-4" id="grainPreview">
        <div v-if="section" class="d-flex justify-center align-center flex-wrap">
            <figure class="mx-3">
                <svg :viewBox="crossSectionViewBox" class="grain-preview__svg" role="img" :aria-label="`${grainLabel} cross-section`">
                    <defs>
                        <clipPath :id="clipId">
                            <circle cx="0" cy="0" :r="section.outerRadius"/>
                        </clipPath>
                    </defs>
                    <circle v-if="section.chamberRadius" class="grain-preview__chamber" cx="0" cy="0" :r="section.chamberRadius"/>
                    <g :clip-path="`url(#${clipId})`">
                        <template v-for="(layer, index) in section.layers" :key="index">
                            <circle v-if="layer.circle" :class="layerClass(layer)" :cx="layer.circle.cx" :cy="layer.circle.cy" :r="layer.circle.r"/>
                            <path v-else :class="layerClass(layer)" :d="toPath(layer.points)"/>
                        </template>
                    </g>
                    <circle class="grain-preview__outline" cx="0" cy="0" :r="section.outerRadius"/>
                </svg>
                <figcaption class="text-caption text-medium-emphasis">Cross-section</figcaption>
            </figure>
            <figure v-if="section.sideView" class="mx-3">
                <svg :viewBox="sideViewBox" class="grain-preview__svg grain-preview__svg--side" :style="sideViewStyle" role="img" aria-label="End burner longitudinal section">
                    <rect class="grain-preview__grain" :x="0" :y="-section.sideView.radius" :width="section.sideView.length" :height="section.sideView.radius * 2"/>
                    <rect v-if="section.sideView.holeRadius > 0 && section.sideView.holeDepth > 0" class="grain-preview__port"
                          :x="section.sideView.length - section.sideView.holeDepth" :y="-section.sideView.holeRadius"
                          :width="section.sideView.holeDepth" :height="section.sideView.holeRadius * 2"/>
                    <rect class="grain-preview__outline" :x="0" :y="-section.sideView.radius" :width="section.sideView.length" :height="section.sideView.radius * 2"/>
                </svg>
                <figcaption class="text-caption text-medium-emphasis">Side cut (nozzle side →)</figcaption>
            </figure>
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
import { buildGrainSection, pointsToPath } from '@/modules/grainGeometry.mjs'

let instanceCount = 0

export default {
    name: 'GrainPreview',
    props: {
        modelValue: Object
    },
    data() {
        return {
            clipId: `grain-preview-clip-${instanceCount++}`
        }
    },
    computed: {
        section() {
            if (!this.modelValue) return null
            return buildGrainSection(this.modelValue.grainType, this.modelValue.grainConfig, this.modelValue.chamberInnerDiameter)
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
    methods: {
        layerClass(layer) {
            return layer.fill === 'grain' ? 'grain-preview__grain' : 'grain-preview__port'
        },
        toPath(points) {
            return pointsToPath(points)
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
    stroke: none;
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
