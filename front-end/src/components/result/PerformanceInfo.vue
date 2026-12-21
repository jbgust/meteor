<template>
    <div v-if="!!performance && !redraw">
        <div class="performance-fields">
            <v-text-field id="motor-class" v-model="performance.motorDescription" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly
                          :suffix="performance.classPercentage+'%'" :label="$t('performance.class')" :messages="getPreviousValue('motorDescription')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.class.cssColor">{{ compareMotors.class.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="thrust-time" v-model="performance.thrustTime" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly :label="$t('performance.thrustTime')"
                          suffix="s" :messages="getPreviousValue('thrustTime')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.thrustTime.cssColor">{{ compareMotors.thrustTime.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="max-thrust" v-model="performance.maxThrust" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly :label="$t('performance.maxThrust')"
                          suffix="N" :messages="getPreviousValue('maxThrust')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.maxThrust.cssColor">{{ compareMotors.maxThrust.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="total-impulse" v-model="performance.totalImpulse" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly :label="$t('performance.totalImpulse')"
                          suffix="Ns" :messages="getPreviousValue('totalImpulse')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.totalImpulse.cssColor">{{ compareMotors.totalImpulse.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="specific-impulse" v-model="performance.specificImpulse" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly :label="$t('performance.specificImpulse')"
                          suffix="s" :messages="getPreviousValue('specificImpulse')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.specificImpulse.cssColor">{{ compareMotors.specificImpulse.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="max-pressure" v-model="performance.maxPressure" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly :label="$t('performance.maxPressure')"
                          :suffix="units.resultPressureUnit" :messages="getPreviousValue('maxPressure')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.maxPressure.cssColor">{{ compareMotors.maxPressure.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="average-pressure" v-model="performance.averagePressure" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly
                          :label="$t('performance.averagePressure')" :suffix="units.resultPressureUnit" :messages="getPreviousValue('averagePressure')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.averagePressure.cssColor">{{ compareMotors.averagePressure.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="nozzle-exit-speed" v-model="performance.exitSpeedInitial" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly :label="$t('performance.exitSpeed')"
                          prefix="Mach" :messages="getPreviousValue('exitSpeedInitial')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.exitSpeedInitial.cssColor">{{ compareMotors.exitSpeedInitial.icon }}</v-icon>
                </template>
            </v-text-field>
            <v-text-field id="grain-mass" v-model="performance.grainMass" :hide-details="!compareWithPrevious" variant="filled" flat class="resultElement" readonly
                          :label="$t('performance.grainMass')" :suffix="units.grainMassUnit" :messages="getPreviousValue('grainMass')" density="compact">
                <template v-if="!!compareMotors" #prepend-inner>
                    <v-icon :color="compareMotors.grainMass.cssColor">{{ compareMotors.grainMass.icon }}</v-icon>
                </template>
            </v-text-field>
        </div>
        <div class="performance-notes">
            <p v-if="showPortThroatAreaWarning" class="label-nozzle" :style="{color: portThroatWarningColor}">
                {{ $t('performance.portThroat', { ratio: currentComputation.performanceResult.portToThroatArea }) }}
                <v-tooltip location="bottom">
                    <template #activator="{ props }">
                        <v-icon v-bind="props">mdi-information-outline</v-icon>
                    </template>
                    <p class="label-nozzle tooltip-performance">
                        {{ $t('performance.portThroatTip') }}
                    </p>
                </v-tooltip>
            </p>
            <p v-if="currentComputation.performanceResult.lowKNCorrection" class="label-nozzle" style="color: red;">
                {{ $t('performance.lowKn') }}
                <v-tooltip location="bottom">
                    <template #activator="{ props }">
                        <v-icon v-bind="props">mdi-information-outline</v-icon>
                    </template>
                    <p class="label-nozzle tooltip-performance">
                        {{ $t('performance.lowKnTip') }}
                    </p>
                </v-tooltip>
            </p>
            <p v-if="currentComputation.performanceResult.optimalDesign" class="label-nozzle text-primary">{{ $t('performance.optimalNozzle', { ratio: currentComputation.performanceResult.optimalNozzleExpansionRatio }) }}</p>
        </div>
    </div>

</template>

<script>
import { mapState } from 'pinia'
import { useComputationStore } from '@/stores/computation.js'
import { comparePerformanceResults } from '@/modules/computationUtils.mjs'
import { nextTick } from 'vue'

export default {
    name: 'PerformanceInfo',
    props: {
        units: { type: Object, required: true }
    },
    data() {
        return {
            showPortThroatAreaWarning: false,
            portThroatWarningColor: 'red',
            performance: null,
            redraw: false
        }
    },
    computed: {
        ...mapState(useComputationStore, ['currentComputation', 'previousComputation', 'compareWithPrevious']),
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
        // immediate: coming back to the motor design page, the results of the store are displayed again
        currentComputation: {
            immediate: true,
            handler(newValue) {
                this.performance = newValue?.performanceResult || null
                if (newValue) {
                    this.showPortThroatAreaWarning = !!newValue.performanceResult.portToThroatAreaWarning && newValue.performanceResult.portToThroatAreaWarning !== 'NORMAL'
                    this.portThroatWarningColor = newValue.performanceResult.portToThroatAreaWarning === 'DANGER' ? 'red' : 'orange'
                }
            }
        }
    },
    methods: {
        getPreviousValue(valueName) {
            if (this.previousComputation && this.compareWithPrevious) {
                return this.$t('performance.before', { value: this.previousComputation.performanceResult[valueName] })
            }
            return ''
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
