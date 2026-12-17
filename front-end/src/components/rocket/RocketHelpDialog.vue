<template>
    <help-dialog-layout ref="layout" :title="$t('rocketHelp.title')" icon="mdi-rocket-outline" :sections="sections">
        <help-section id="rocketStart" :title="$t('rocketHelp.sections.start')" icon="mdi-flag-checkered">
            <p>{{ $t('rocketHelp.start.intro') }}</p>
            <ol>
                <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                <li v-for="step in ['motor', 'structure', 'masses', 'flight', 'results', 'save']" :key="step" v-html="$t(`rocketHelp.start.steps.${step}`)" />
            </ol>
        </help-section>

        <help-section id="rocketConventions" :title="$t('rocketHelp.sections.conventions')" icon="mdi-ruler">
            <ul>
                <li v-for="item in ['units', 'positions', 'motor', 'diameter']" :key="item">{{ $t(`rocketHelp.conventions.${item}`) }}</li>
            </ul>
        </help-section>

        <help-section id="rocketStructure" :title="$t('rocketHelp.sections.structure')" icon="mdi-rocket-outline">
            <h3>{{ $t('rocket.sections.noseCone') }}</h3>
            <p>{{ $t('rocketHelp.structure.noseCone') }}</p>
            <h3>{{ $t('rocket.sections.bodyTube') }}</h3>
            <p>{{ $t('rocketHelp.structure.bodyTube') }}</p>
            <h3>{{ $t('rocket.sections.fins') }}</h3>
            <p>{{ $t('rocketHelp.structure.fins') }}</p>
            <svg id="rocketHelpFinDiagram" class="fin-diagram" viewBox="0 0 450 224" role="img" :aria-label="$t('rocket.sections.fins')">
                <!-- body tube and its aft end -->
                <rect x="10" y="150" width="340" height="40" class="fin-diagram__tube" />
                <line x1="350" y1="150" x2="350" y2="190" class="fin-diagram__aft" />
                <text x="16" y="175" class="fin-diagram__note">← {{ $t('rocketHelp.structure.noseSide') }}</text>
                <!-- fin: root leading edge 130, root chord 160, sweep 70, tip chord 70, span 90, 60 from the aft end -->
                <path d="M130,150 L200,60 L270,60 L290,150 Z" class="fin-diagram__fin" />
                <!-- root chord -->
                <g class="fin-diagram__dim">
                    <line x1="130" y1="202" x2="290" y2="202" />
                    <line x1="130" y1="196" x2="130" y2="208" /><line x1="290" y1="196" x2="290" y2="208" />
                    <text x="210" y="220">{{ $t('rocket.fields.rootChord') }}</text>
                </g>
                <!-- distance from aft end -->
                <g class="fin-diagram__dim">
                    <line x1="290" y1="202" x2="350" y2="202" />
                    <line x1="350" y1="196" x2="350" y2="208" />
                    <text x="446" y="220" class="fin-diagram__end">{{ $t('rocket.fields.distanceFromAftEnd') }}</text>
                </g>
                <!-- tip chord -->
                <g class="fin-diagram__dim">
                    <line x1="200" y1="44" x2="270" y2="44" />
                    <line x1="200" y1="38" x2="200" y2="50" /><line x1="270" y1="38" x2="270" y2="50" />
                    <text x="235" y="32">{{ $t('rocket.fields.tipChord') }}</text>
                </g>
                <!-- sweep length -->
                <g class="fin-diagram__dim">
                    <line x1="130" y1="44" x2="200" y2="44" />
                    <line x1="130" y1="38" x2="130" y2="50" />
                    <line x1="130" y1="50" x2="130" y2="150" class="fin-diagram__guide" />
                    <text x="150" y="20">{{ $t('rocket.fields.sweepLength') }}</text>
                </g>
                <!-- span -->
                <g class="fin-diagram__dim">
                    <line x1="300" y1="60" x2="300" y2="150" />
                    <line x1="294" y1="60" x2="306" y2="60" /><line x1="294" y1="150" x2="306" y2="150" />
                    <line x1="270" y1="60" x2="294" y2="60" class="fin-diagram__guide" />
                    <text x="310" y="108" class="fin-diagram__start">{{ $t('rocket.fields.span') }}</text>
                </g>
            </svg>
            <h3>{{ $t('rocket.sections.masses') }}</h3>
            <p>{{ $t('rocketHelp.structure.masses') }}</p>
        </help-section>

        <help-section id="rocketMotor" :title="$t('rocketHelp.sections.motor')" icon="mdi-fire">
            <p>{{ $t('rocketHelp.motor.curve') }}</p>
            <p>{{ $t('rocketHelp.motor.dimensions') }}</p>
        </help-section>

        <help-section id="rocketFlight" :title="$t('rocketHelp.sections.flight')" icon="mdi-parachute-outline">
            <table class="help-table">
                <tbody>
                    <tr v-for="field in flightFields" :key="field">
                        <th>{{ $t(`rocket.fields.${field}`) }}</th>
                        <td>{{ $t(`rocketHelp.flight.${field}`) }}</td>
                    </tr>
                </tbody>
            </table>
            <h3>{{ $t('rocket.fields.deploymentEvent') }}</h3>
            <ul>
                <li><b>{{ $t('rocket.deployment.BURNOUT') }}</b> — {{ $t('rocketHelp.flight.burnout') }}</li>
                <li><b>{{ $t('rocket.deployment.APOGEE') }}</b> — {{ $t('rocketHelp.flight.apogee') }}</li>
            </ul>
        </help-section>

        <help-section id="rocketHelpResults" :title="$t('rocketHelp.sections.results')" icon="mdi-chart-bell-curve">
            <table class="help-table">
                <tbody>
                    <tr v-for="result in results" :key="result">
                        <th>{{ $t(`rocket.results.${result}`) }}</th>
                        <td>{{ $t(`rocketHelp.results.${result}`) }}</td>
                    </tr>
                </tbody>
            </table>
            <p>{{ $t('rocketHelp.results.warnings') }}</p>
        </help-section>

        <help-section id="rocketModel" :title="$t('rocketHelp.sections.model')" icon="mdi-function-variant">
            <ul>
                <li v-for="item in ['stability', 'flight', 'drag', 'limits']" :key="item">{{ $t(`rocketHelp.model.${item}`) }}</li>
            </ul>
            <h3>{{ $t('rocketHelp.model.qualificationTitle') }}</h3>
            <p>{{ $t('rocketHelp.model.qualification') }}</p>
            <table class="help-table">
                <thead>
                    <tr><th /><th>OpenRocket</th><th>Meteor</th></tr>
                </thead>
                <tbody>
                    <tr v-for="row in qualification" :key="row.key">
                        <td>{{ $t(`rocket.results.${row.key}`) }}</td>
                        <td>{{ row.openRocket }}</td>
                        <td>{{ row.meteor }}</td>
                    </tr>
                </tbody>
            </table>
            <p>{{ $t('rocketHelp.model.descent') }}</p>
        </help-section>
    </help-dialog-layout>
</template>

<script>
import HelpDialogLayout from '@/components/help/HelpDialogLayout.vue'
import HelpSection from '@/components/help/HelpSection.vue'

/**
 * Manual of the rocket design screen.
 */
export default {
    name: 'RocketHelpDialog',
    components: { HelpDialogLayout, HelpSection },
    data() {
        return {
            flightFields: ['railLengthInMeter', 'launchAltitudeInMeter', 'dragCoefficient', 'parachuteDiameter', 'parachuteDragCoefficient', 'ejectionDelayInSecond'],
            results: ['stabilityMargin', 'cp', 'liftoffCg', 'apogee', 'maxVelocity', 'railExitVelocity', 'optimalEjectionDelay', 'groundHitVelocity'],
            // OpenRocketQualificationTest of the backend (docs/qualification-openrocket.md): Horizon, METEOR V3 F54 motor
            qualification: [
                { key: 'apogee', openRocket: '273.2 m', meteor: '274.0 m' },
                { key: 'maxVelocity', openRocket: '76.3 m/s', meteor: '76.4 m/s' },
                { key: 'cp', openRocket: '673.5 mm', meteor: '673.7 mm' },
                { key: 'groundHitVelocity', openRocket: '7.04 m/s', meteor: '7.03 m/s' }
            ]
        }
    },
    computed: {
        sections() {
            return [
                { id: 'rocketStart', title: this.$t('rocketHelp.sections.start'), icon: 'mdi-flag-checkered' },
                { id: 'rocketConventions', title: this.$t('rocketHelp.sections.conventions'), icon: 'mdi-ruler' },
                { id: 'rocketStructure', title: this.$t('rocketHelp.sections.structure'), icon: 'mdi-rocket-outline' },
                { id: 'rocketMotor', title: this.$t('rocketHelp.sections.motor'), icon: 'mdi-fire' },
                { id: 'rocketFlight', title: this.$t('rocketHelp.sections.flight'), icon: 'mdi-parachute-outline' },
                { id: 'rocketHelpResults', title: this.$t('rocketHelp.sections.results'), icon: 'mdi-chart-bell-curve' },
                { id: 'rocketModel', title: this.$t('rocketHelp.sections.model'), icon: 'mdi-function-variant' }
            ]
        }
    },
    methods: {
        show(showHelp = true) {
            this.$refs.layout.show(showHelp)
        }
    }
}
</script>

<style scoped>
.fin-diagram {
    display: block;
    width: 100%;
    max-width: 520px;
    margin: 8px 0 14px;
}
.fin-diagram__tube {
    fill: rgba(54, 81, 212, .06);
    stroke: #94A3B8;
}
.fin-diagram__aft {
    stroke: #0F172A;
    stroke-width: 2;
}
.fin-diagram__fin {
    fill: rgba(54, 81, 212, .15);
    stroke: rgb(var(--v-theme-primary));
    stroke-width: 2;
}
.fin-diagram__dim line {
    stroke: rgb(var(--v-theme-accent));
}
.fin-diagram__dim .fin-diagram__guide {
    stroke: #94A3B8;
    stroke-dasharray: 3 3;
}
.fin-diagram text {
    font-size: 12px;
    fill: #0F172A;
    text-anchor: middle;
}
.fin-diagram text.fin-diagram__start,
.fin-diagram text.fin-diagram__note {
    text-anchor: start;
}
.fin-diagram text.fin-diagram__end {
    text-anchor: end;
}
.fin-diagram__note {
    fill: #64748B !important;
}
</style>
