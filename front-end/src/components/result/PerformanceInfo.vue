<template>
    <div v-if="!!performance && !redraw">
        <div class="performance-fields">
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="motor-class" :suffix="performance.classPercentage+'%'"
                          :label="$t('performance.class')" v-model="performance.motorDescription" :messages="getPreviousValue('motorDescription')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors" >
                    <v-icon :color="compareMotors.class.cssColor">{{ compareMotors.class.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="thrust-time" :label="$t('performance.thrustTime')" suffix="s"
                          v-model="performance.thrustTime" :messages="getPreviousValue('thrustTime')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.thrustTime.cssColor">{{ compareMotors.thrustTime.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="max-thrust" :label="$t('performance.maxThrust')" suffix="N"
                          v-model="performance.maxThrust" :messages="getPreviousValue('maxThrust')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.maxThrust.cssColor">{{ compareMotors.maxThrust.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="total-impulse" :label="$t('performance.totalImpulse')" suffix="Ns"
                          v-model="performance.totalImpulse" :messages="getPreviousValue('totalImpulse')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.totalImpulse.cssColor">{{ compareMotors.totalImpulse.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="specific-impulse" :label="$t('performance.specificImpulse')" suffix="s"
                          v-model="performance.specificImpulse" :messages="getPreviousValue('specificImpulse')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.specificImpulse.cssColor">{{ compareMotors.specificImpulse.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="max-pressure" :label="$t('performance.maxPressure')" :suffix="units.resultPressureUnit"
                          v-model="performance.maxPressure" :messages="getPreviousValue('maxPressure')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.maxPressure.cssColor">{{ compareMotors.maxPressure.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="average-pressure" :label="$t('performance.averagePressure')"
                          :suffix="units.resultPressureUnit" v-model="performance.averagePressure" :messages="getPreviousValue('averagePressure')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.averagePressure.cssColor">{{ compareMotors.averagePressure.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="nozzle-exit-speed" :label="$t('performance.exitSpeed')" prefix="Mach"
                          v-model="performance.exitSpeedInitial" :messages="getPreviousValue('exitSpeedInitial')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.exitSpeedInitial.cssColor">{{ compareMotors.exitSpeedInitial.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly id="grain-mass" :label="$t('performance.grainMass')"
                          :suffix="units.grainMassUnit" v-model="performance.grainMass" :messages="getPreviousValue('grainMass')" density="compact">
                <template v-slot:prepend-inner v-if="!!compareMotors">
                    <v-icon :color="compareMotors.grainMass.cssColor">{{ compareMotors.grainMass.icon }}</v-icon>
                </template>
            </v-text-field>
        </div>
        <div class="performance-notes">
            <p class="label-nozzle" v-bind:style="{color: this.portThroatWarningColor}" v-if="showPortThroatAreaWarning">
                {{ $t('performance.portThroat', { ratio: currentComputation.performanceResult.portToThroatArea }) }}
                <v-tooltip location="bottom">
                    <template v-slot:activator="{ props }">
                        <v-icon v-bind="props">mdi-information-outline</v-icon>
                    </template>
                    <p class="label-nozzle tooltip-performance">
                        {{ $t('performance.portThroatTip') }}
                    </p>
                </v-tooltip>
            </p>
            <p class="label-nozzle" style="color: red;" v-if="currentComputation.performanceResult.lowKNCorrection">
                {{ $t('performance.lowKn') }}
                <v-tooltip location="bottom">
                    <template v-slot:activator="{ props }">
                        <v-icon v-bind="props">mdi-information-outline</v-icon>
                    </template>
                    <p class="label-nozzle tooltip-performance">
                        {{ $t('performance.lowKnTip') }}
                    </p>
                </v-tooltip>
            </p>
            <p class="label-nozzle text-primary" v-if="currentComputation.performanceResult.optimalDesign">{{ $t('performance.optimalNozzle', { ratio: currentComputation.performanceResult.optimalNozzleExpansionRatio }) }}</p>
        </div>
    </div>

</template>

<script>
import { mapGetters } from 'vuex'
import { comparePerformanceResults } from '@/modules/computationUtils.mjs'
import { nextTick } from 'vue'

export default {
    name: 'PerformanceInfo',
    data() {
        return {
            showPortThroatAreaWarning: false,
            portThroatWarningColor: 'red',
            performance: null,
            redraw: false
        }
    },
    props: {
        units: Object
    },
    methods: {
        getPreviousValue(valueName) {
            if (this.previousComputation && this.compareWithPrevious) {
                return this.$t('performance.before', { value: this.previousComputation.performanceResult[valueName] })
            }
            return ''
        }
    },
    computed: {
        ...mapGetters('computation', ['currentComputation', 'previousComputation', 'compareWithPrevious']),
        compareMotors() {
            if (this.previousComputation && this.compareWithPrevious) {
                return comparePerformanceResults(this.currentComputation.performanceResult, this.previousComputation.performanceResult)
            } else {
                return undefined
            }
        }
    },
    watch: {
        compareMotors() {
            this.redraw = true
            nextTick(() => { this.redraw = false })
        },
        currentComputation(newValue) {
            this.performance = newValue.performanceResult
            if (newValue) {
                this.showPortThroatAreaWarning = !!newValue.performanceResult.portToThroatAreaWarning && newValue.performanceResult.portToThroatAreaWarning !== 'NORMAL'
                this.portThroatWarningColor = newValue.performanceResult.portToThroatAreaWarning === 'DANGER' ? 'red' : 'orange'
            }
        }
    }
}
</script>

<style lang="scss" scoped>
    /* results as KPI tiles */
    .performance-fields {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 10px;
    }
    .resultElement :deep(.v-field) {
        border-radius: 12px;
        background: rgb(var(--v-theme-background));
    }
    .resultElement :deep(.v-field__outline) {
        display: none;
    }
    .resultElement :deep(.v-field__overlay) {
        opacity: 0 !important;
    }
    .resultElement :deep(.v-label.v-field-label--floating) {
        font-size: .72rem;
        font-weight: 500;
        letter-spacing: .02em;
        opacity: .7;
    }
    .resultElement :deep(input) {
        font-family: var(--v-font-heading);
        font-size: 1.15rem;
        font-weight: 600;
        color: #0F172A;
    }
    .resultElement :deep(.v-text-field__suffix),
    .resultElement :deep(.v-text-field__prefix) {
        font-size: .85rem;
        opacity: .6;
    }
    .resultElement :deep(#motor-class) {
        color: rgb(var(--v-theme-primary));
    }
    .performance-notes {
        padding: 10px 2px 0;
    }
    .label-nozzle {
        margin-bottom: 4px;
        font-size: .9rem;
    }
    .tooltip-performance {
        max-width: 300px;
        text-align: justify;
        margin-bottom: 0;
    }
</style>
