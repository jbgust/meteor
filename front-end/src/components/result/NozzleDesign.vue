<template>
    <div v-if="currentComputation">
        <v-btn color="primary" variant="tonal" density="compact" @click="showNozzleDesignDialog = true">
            <v-icon start>mdi-ruler-square</v-icon>
            {{ $t('nozzle.button') }}</v-btn>

        <v-dialog ref="errorModal" v-model="showNozzleDesignDialog" persistent width="470px">
            <v-card>
                <v-card-title class="dialog-title">
                    {{ $t('nozzle.title') }}
                </v-card-title>
                <v-card-text>
                    <v-col>
                        <v-alert
                            variant="outlined"
                            density="compact"
                            border-color="top"
                            border="start"
                            :model-value="alert"
                            color="error"
                            icon="mdi-alert-box-outline">
                            {{ $t('nozzle.formInvalid') }}
                        </v-alert>
                        <v-row>
                            <v-col class="pl-5 pr-5 mt-5">
                                <v-form ref="nozzleDesignForm">
                                    <v-row>
                                        <v-text-field id="convergenceAngle" v-model="modelValue.convergenceAngle" :label="$t('nozzle.convergenceAngle')" suffix="°" :oninput="formIsValid" :rules="rangeRules" step="0.01" class="mr-2" />
                                        <v-text-field id="divergenceAngle" v-model="modelValue.divergenceAngle" :label="$t('nozzle.divergenceAngle')" suffix="°" :oninput="formIsValid" :rules="rangeRules" step="0.01" />
                                    </v-row>
                                </v-form>
                                <div class="mt-5">
                                    <span class="label-nozzle-desing">{{ $t('nozzle.convergenceLength') }}&nbsp;</span>
                                    <span v-text="convergenceLenght" />
                                </div>
                                <div>
                                    <span class="label-nozzle-desing">{{ $t('nozzle.divergenceLength') }}&nbsp;</span>
                                    <span v-text="divergenceLenght" />
                                </div>
                                <div>
                                    <span class="label-nozzle-desing">{{ $t('nozzle.exitDiameter') }}&nbsp;</span>
                                    <span v-text="`${currentComputation.performanceResult.nozzleExitDiameter} ${units.lengthUnit}`" />
                                </div>
                                <h3 class="mt-5">{{ $t('nozzle.legend') }}</h3>
                                <img src="../../assets/Nozzle_illustration.svg" width="100%">
                            </v-col>
                        </v-row>
                    </v-col>
                </v-card-text>
                <v-card-actions>
                    <v-spacer />
                    <v-btn id="btnCloseNozzleDesign" theme="dark" variant="tonal" @click="close">
                        <v-icon>mdi-close</v-icon>
                        {{ $t('nozzle.close') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>

<script>
import { rangeRule } from '../../modules/formValidationRules.mjs'
import { computeNozzleLength } from '../../modules/computationUtils.mjs'
import { mapState } from 'pinia'
import { useComputationStore } from '@/stores/computation.js'

export default {
    name: 'NozzleDesign',
    props: {
        modelValue: { type: Object, default: () => { return { convergenceAngle: 60, divergenceAngle: 24 } } },
        units: { type: Object, required: true }
    },
    data() {
        return {
            showNozzleDesignDialog: false,
            rangeRules: rangeRule(1, 90),
            formOK: true,
            alert: false
        }
    },
    computed: {
        ...mapState(useComputationStore, ['currentComputation']),
        divergenceLenght() {
            return this.computeResult(this.currentComputation.performanceResult.divergenceCrossSectionDiameter, this.modelValue.divergenceAngle)
        },
        convergenceLenght() {
            return this.computeResult(this.currentComputation.performanceResult.convergenceCrossSectionDiameter, this.modelValue.convergenceAngle)
        }
    },
    mounted() {
        this.formIsValid()
    },
    methods: {
        computeResult(sectionDiameter, angle) {
            const precision = this.units.lengthUnit === 'mm' ? 2 : 4
            return computeNozzleLength(sectionDiameter, angle).toFixed(precision) + ' ' + this.units.lengthUnit
        },
        formIsValid() {
            if(this.$refs.nozzleDesignForm)
                this.$refs.nozzleDesignForm.validate().then((result) => {
                    this.formOK = result.valid
                    if(this.formOK)
                    {
                        this.alert = false
                    }
                })
        },
        close() {
            if (!this.formOK) {
                this.alert=true
            }
            else {
                this.showNozzleDesignDialog = false
            }
        }
    }
}
</script>

<style lang="css">
    .label-nozzle-desing {
        font-weight: bold;
        width: 180px;
        display: inline-block;
    }
</style>
