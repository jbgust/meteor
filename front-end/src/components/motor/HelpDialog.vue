<template>
    <help-dialog-layout ref="layout" :title="$t('help.title')" icon="mdi-book-open-variant" :sections="sections">
        <help-section id="start" :title="$t('help.sections.start')" icon="mdi-flag-checkered">
            <p>{{ $t('help.start.intro') }}</p>
            <ol>
                <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                <li v-for="step in ['propellant', 'chamber', 'grain', 'compute', 'results', 'save']" :key="step" v-html="$t(`help.start.steps.${step}`)" />
            </ol>
            <p class="help-note"><v-icon size="18" color="primary">mdi-rocket-outline</v-icon><span>{{ $t('help.start.rocket') }}</span></p>
        </help-section>

        <help-section id="propellant" :title="$t('help.sections.propellant')" icon="mdi-flask-outline">
            <p>{{ $t('help.propellant.builtIn') }}</p>
            <ul>
                <li v-for="key in propellantKeys" :key="key">{{ $t(`propellantNames.${key}`) }}</li>
            </ul>
            <h3>{{ $t('help.propellant.customTitle') }}</h3>
            <p>{{ $t('help.propellant.custom') }}</p>
            <p>{{ $t('help.propellant.burnRate') }}</p>
        </help-section>

        <help-section id="grains" :title="$t('help.sections.grains')" icon="mdi-star-four-points-outline">
            <p>{{ $t('help.grains.intro') }}</p>
            <img :src="images.motor" class="help-image" :alt="$t('help.grains.motorAlt')">
            <p>{{ $t('help.grains.preview') }}</p>
            <h3>{{ $t('help.grains.surfacesTitle') }}</h3>
            <p>{{ $t('help.grains.surfaces') }}</p>
            <div class="surface-grid">
                <figure v-for="surface in surfaces" :key="surface.key">
                    <img :src="surface.image" :alt="$t(`help.grains.${surface.key}`)">
                    <figcaption>{{ $t(`help.grains.${surface.key}`) }}</figcaption>
                </figure>
            </div>
        </help-section>

        <div class="grain-grid">
            <help-section v-for="grain in grains" :id="grain.id" :key="grain.id" :title="$t(`grain.types.${grain.type}`)" sub>
                <p>{{ $t(`help.grainTexts.${grain.id}`) }}</p>
                <img v-for="(image, index) in grain.images" :key="index" :src="image" class="help-image" :alt="$t(`grain.types.${grain.type}`)">
            </help-section>
        </div>

        <help-section id="results" :title="$t('help.sections.results')" icon="mdi-chart-line">
            <p>{{ $t('help.results.intro') }}</p>
            <table class="help-table">
                <tbody>
                    <tr v-for="item in resultItems" :key="item.key">
                        <th>{{ $t(item.label) }}</th>
                        <td>{{ $t(`help.results.items.${item.key}`) }}</td>
                    </tr>
                </tbody>
            </table>
            <p>{{ $t('help.results.charts') }}</p>
            <p>{{ $t('help.results.compare') }}</p>
            <h3>{{ $t('help.results.warningsTitle') }}</h3>
            <ul>
                <li><b>{{ $t('help.results.portThroatTitle') }}</b> {{ $t('performance.portThroatTip') }}</li>
                <li><b>{{ $t('performance.lowKn') }}</b> {{ $t('performance.lowKnTip') }}</li>
            </ul>
        </help-section>

        <help-section id="nozzle" :title="$t('help.sections.nozzle')" icon="mdi-cone">
            <p>{{ $t('help.nozzle.optimal') }}</p>
            <p>{{ $t('help.nozzle.tool') }}</p>
        </help-section>

        <help-section id="advanced" :title="$t('help.sections.advanced')" icon="mdi-tune-variant">
            <p>{{ $t('help.advanced.intro') }}</p>
            <table class="help-table">
                <thead>
                    <tr>
                        <th>{{ $t('help.advanced.setting') }}</th>
                        <th>{{ $t('help.advanced.defaultValue') }}</th>
                        <th>{{ $t('help.advanced.description') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="setting in advancedSettings" :key="setting.key">
                        <td>{{ label(`advanced.${setting.label}`) }}</td>
                        <td class="text-no-wrap">{{ setting.value }}</td>
                        <td>{{ $t(`help.advanced.items.${setting.key}`) }}</td>
                    </tr>
                </tbody>
            </table>
        </help-section>

        <help-section id="save" :title="$t('help.sections.save')" icon="mdi-content-save-outline">
            <p>{{ $t('help.save.account') }}</p>
            <p>{{ $t('help.save.actions') }}</p>
        </help-section>

        <help-section id="rasp" :title="$t('help.sections.rasp')" icon="mdi-export">
            <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
            <p v-html="$t('help.rasp.intro')" />
            <p>{{ $t('help.rasp.fields') }}</p>
            <p>{{ $t('help.rasp.import') }}</p>
            <p>{{ $t('help.rasp.format') }} <a href="http://www.thrustcurve.org/raspformat.shtml" target="_blank">thrustcurve.org</a></p>
        </help-section>
    </help-dialog-layout>
</template>

<script>
import HelpDialogLayout from '@/components/help/HelpDialogLayout.vue'
import HelpSection from '@/components/help/HelpSection.vue'
import finocylHelp from '@/assets/help/finocyl-help.svg'
import starHelp from '@/assets/help/star-help.svg'
import moonburner from '@/assets/help/moon-burner.png'
import rodTube from '@/assets/help/rod-tube.png'
import cslotNoCore from '@/assets/help/c-slot_no-core.png'
import cslot from '@/assets/help/c-slot.png'
import motor from '@/assets/help/motor.png'
import grain from '@/assets/help/grain.png'
import outerSurface from '@/assets/help/outer_surface.png'
import endSurface from '@/assets/help/end_surface.png'
import coreSurface from '@/assets/help/core_surface.png'
import endBurnerhelp from '@/assets/help/end-burner-help.png'
import { defaultAdvanceConfig } from '@/modules/dataDemo.mjs'
import { C_SLOT, END_BURNER, FINOCYL, HOLLOW, MOON_BURNER, ROD_TUBE, STAR } from '@/modules/grainsConstants.mjs'

/**
 * Manual of the motor design screen.
 */
export default {
    name: 'HelpDialog',
    components: { HelpDialogLayout, HelpSection },
    data() {
        return {
            images: { motor },
            surfaces: [
                { key: 'outerSurface', image: outerSurface },
                { key: 'endSurface', image: endSurface },
                { key: 'coreSurface', image: coreSurface }
            ],
            // the ids are the anchors used by the table of contents
            grains: [
                { id: 'hollow', type: HOLLOW, images: [grain] },
                { id: 'finocyl', type: FINOCYL, images: [finocylHelp] },
                { id: 'star', type: STAR, images: [starHelp] },
                { id: 'moonburner', type: MOON_BURNER, images: [moonburner] },
                { id: 'rodTube', type: ROD_TUBE, images: [rodTube] },
                { id: 'cSlot', type: C_SLOT, images: [cslotNoCore, cslot] },
                { id: 'endburner', type: END_BURNER, images: [endBurnerhelp] }
            ],
            resultItems: [
                { key: 'class', label: 'performance.class' },
                { key: 'totalImpulse', label: 'performance.totalImpulse' },
                { key: 'specificImpulse', label: 'performance.specificImpulse' },
                { key: 'thrust', label: 'performance.maxThrust' },
                { key: 'pressure', label: 'performance.maxPressure' },
                { key: 'exitSpeed', label: 'performance.exitSpeed' },
                { key: 'grainMass', label: 'performance.grainMass' }
            ],
            advancedSettings: [
                { key: 'densityRatio', label: 'densityRatio', value: defaultAdvanceConfig.densityRatio },
                { key: 'combustionEfficiency', label: 'combustionEfficiency', value: defaultAdvanceConfig.combustionEfficiencyRatio },
                { key: 'nozzleEfficiency', label: 'nozzleEfficiency', value: defaultAdvanceConfig.nozzleEfficiency },
                { key: 'nozzleErosion', label: 'nozzleErosion', value: `${defaultAdvanceConfig.nozzleErosionInMillimeter} mm` },
                { key: 'ambientPressure', label: 'ambientPressure', value: `${defaultAdvanceConfig.ambiantPressureInMPa} MPa` },
                { key: 'erosiveThreshold', label: 'erosiveThreshold', value: defaultAdvanceConfig.erosiveBurningAreaRatioThreshold },
                { key: 'erosiveVelocity', label: 'erosiveVelocity', value: defaultAdvanceConfig.erosiveBurningVelocityCoefficient },
                { key: 'optimalNozzle', label: 'optimalNozzle', value: '✓' }
            ]
        }
    },
    computed: {
        sections() {
            return [
                { id: 'start', title: this.$t('help.sections.start'), icon: 'mdi-flag-checkered' },
                { id: 'propellant', title: this.$t('help.sections.propellant'), icon: 'mdi-flask-outline' },
                { id: 'grains', title: this.$t('help.sections.grains'), icon: 'mdi-star-four-points-outline' },
                ...this.grains.map(grain => ({ id: grain.id, title: this.$t(`grain.types.${grain.type}`), sub: true })),
                { id: 'results', title: this.$t('help.sections.results'), icon: 'mdi-chart-line' },
                { id: 'nozzle', title: this.$t('help.sections.nozzle'), icon: 'mdi-cone' },
                { id: 'advanced', title: this.$t('help.sections.advanced'), icon: 'mdi-tune-variant' },
                { id: 'save', title: this.$t('help.sections.save'), icon: 'mdi-content-save-outline' },
                { id: 'rasp', title: this.$t('help.sections.rasp'), icon: 'mdi-export' }
            ]
        },
        propellantKeys() {
            return Object.keys(this.$tm('propellantNames'))
        }
    },
    methods: {
        show(showHelp = true) {
            this.$refs.layout.show(showHelp)
        },
        // labels of the form end with a colon
        label(key) {
            return this.$t(key).replace(/\s*:\s*$/, '')
        }
    }
}
</script>

<style scoped>
.help-image {
    display: block;
    max-width: min(100%, 450px);
    margin: 8px 0 12px;
}
.surface-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
}
.surface-grid figure {
    margin: 0;
    text-align: center;
}
.surface-grid img {
    max-width: 100%;
    max-height: 180px;
}
.surface-grid figcaption {
    font-size: .85rem;
    font-weight: 600;
    color: #0F172A;
}
.grain-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
}
</style>
