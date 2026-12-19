<template>
    <v-container>
        <v-form ref="formJSRM">
            <motor-configuration
                ref="motorConfiguration"
                v-model="formValue"
                :units="units"
                @reset-validation="$refs.formJSRM.resetValidation()" @propellant-deleted="catchDeletedPropellant" />
            <advanced-configuration ref="advanceSettings" v-model="extraConfig" :units="units" @reset="resetConfig" />

            <grain-preview :model-value="formValue" :units="units" />

            <div v-if="!disabledButtons" id="runComputationToolbar" class="run-toolbar">
                <v-btn variant="text" prepend-icon="mdi-restore" @click="reset">
                    {{ $t('common.reset') }}
                </v-btn>
                <v-tooltip location="top">
                    <template #activator="{ props }">
                        <v-btn v-bind="props" variant="tonal" color="primary" :aria-label="$t('run.advanced')" @click="$refs.advanceSettings.show()">
                            <v-icon id="btnAdvancedSettings">mdi-tune-variant</v-icon>
                        </v-btn>
                    </template>
                    <span>{{ $t('run.advanced') }}</span>
                </v-tooltip>
                <v-btn class="run-toolbar__submit" color="primary" variant="flat" :loading="loading" prepend-icon="mdi-rocket-launch" @click="runComputation">
                    {{ $t('run.submit') }}
                </v-btn>
            </div>

            <v-dialog ref="errorModal" v-model="showError" max-width="700px">

                <v-card>
                    <v-card-title class="dialog-title">
                        {{ $t('run.failed') }}
                    </v-card-title>

                    <v-card-text class="mt-5">
                        <v-textarea v-show="errorDetail == null" v-model="errorMessage"
                                    readonly
                                    variant="outlined" />

                        <v-textarea v-show="errorDetail !== null" v-model="errorDetail"
                                    readonly
                                    variant="outlined"
                                    :label="errorMessage" />
                    </v-card-text>

                    <v-divider />

                    <v-card-actions>
                        <v-spacer />
                        <v-btn
                            color="secondary"
                            @click="$emit('showDocumentation')">
                            {{ $t('run.readDocumentation') }}
                        </v-btn>
                        <v-btn
                            color="primary"
                            @click="showError = false">
                            {{ $t('common.close') }}
                        </v-btn>
                    </v-card-actions>
                </v-card>
            </v-dialog>
        </v-form>
        <v-overlay :model-value="loading" class="align-center justify-center">
            <v-row>
                <v-col class="align-self-center text-center">
                    <v-progress-circular class="align-center" indeterminate size="64" color="accent" width="6" />
                    <div class="text-center mt-30"><h3 class="text-white">{{ $t('run.inProgress') }}</h3></div>
                </v-col>
            </v-row>
        </v-overlay>
    </v-container>
</template>

<script>

import Axios from 'axios'
import AdvancedConfiguration from './motor/AdvancedConfiguration.vue'
import MotorConfiguration from './motor/MotorConfiguration.vue'
import GrainPreview from './motor/GrainPreview.vue'
import { defaultAdvanceConfig } from '../modules/dataDemo.mjs'
import { HOLLOW } from '../modules/grainsConstants.mjs'
import { computationUrl } from '../modules/rocketDesign.mjs'
import { mapActions, mapState } from 'pinia'
import { useComputationStore } from '@/stores/computation.js'

export default {
    name: 'SolidRocketMotor',
    components: { MotorConfiguration, AdvancedConfiguration, GrainPreview },
    props: {
        units: { type: Object, required: true }
    },
    emits: ['showDocumentation', 'computation-success', 'reset'],
    data() {
        return {
            formValue: { },
            extraConfig: this.getDefaultAdvanceConfig(),
            errorMessage: null,
            errorDetail: null,
            showError: false,
            disabledButtons: false,
            loading: false
        }
    },
    computed: {
        ...mapState(useComputationStore, ['currentComputation'])
    },
    methods: {
        catchDeletedPropellant(propellantId) {
            if (this.formValue.propellantId === propellantId) {
                this.formValue.propellantId = null
            }
        },
        showLoadingOverlay(loading) {
            this.loading = loading
        },
        resetConfig() {
            this.extraConfig = this.getDefaultAdvanceConfig()
        },
        getDefaultAdvanceConfig() {
            return Object.assign({}, defaultAdvanceConfig)
        },
        getGrainType() {
            return this.formValue.grainType
        },
        duplicateMotor() {
            this.formValue.name += ' ' + this.getDateTimeAsString()
        },
        getDateTimeAsString() {
            return new Date().toLocaleString()
        },
        validateForm(functionToExecute = () => console.error('NOT implemented check validateForm()')) {
            this.$refs.formJSRM.validate()
                .then(result => {
                    if (result.valid) {
                        functionToExecute()
                    }
                })
        },
        checkGrainAndGetURL() {
            return {
                grainCheck: this.getGrainType() === HOLLOW ? this.checkMotorDimensions() : true,
                url: computationUrl(this.getGrainType())
            }
        },
        ...mapActions(useComputationStore, ['setCurrentComputation', 'setPreviousComputation', 'saveCurrentMotor']),
        runComputationExecutor() {
            const component = this
            let request
            const checkGrainAndGetURL = this.checkGrainAndGetURL()
            if (checkGrainAndGetURL.grainCheck) {
                request = this.buildRequest()
                this.loading = true
                Axios.post(checkGrainAndGetURL.url, request)
                    .then((response) => {
                        if (this.currentComputation) {
                            this.setPreviousComputation(this.currentComputation)
                        }
                        this.setCurrentComputation(response.data)
                        component.$emit('computation-success', request)
                        component.loading = false
                    })
                    .catch(function(error) {
                        console.error(error)
                        component.loading = false

                        if (!(error.response && error.response.status === 401)) {
                            if (error.response && error.response.data) {
                                component.errorMessage = error.response.data.message
                            } else {
                                component.errorMessage = component.$t('run.unknownError')
                            }

                            component.errorDetail = null
                            if (error.response && error.response.data && error.response.data.detail != null) {
                                component.errorDetail = error.response.data.detail
                                console.error(error.response.data.detail)
                            }
                            component.showError = true
                        }
                    })
            }
        },
        runComputation() {
            const checkGrainAndGetURL = this.checkGrainAndGetURL()
            if (checkGrainAndGetURL.grainCheck) {
                this.$refs.formJSRM.validate().then(result => {
                    if (result.valid) {
                        this.runComputationExecutor()
                    }
                })
            }
        },
        checkMotorDimensions() {
            if (this.formValue.chamberLength < this.formValue.grainConfig.segmentLength * this.formValue.grainConfig.numberOfSegment) {
                this.errorDetail = this.$t('run.dimensionsError')
                this.showError = true
                return false
            }
            return true
        },

        buildExport() {
            let request = Object.assign({ }, this.formValue)
            request.extraConfig = Object.assign({}, this.extraConfig)
            request.measureUnit = this.units.type
            delete request.measureUnit
            return request
        },
        buildRequest() {
            let request = Object.assign({ }, this.formValue)
            request.extraConfig = Object.assign({}, this.extraConfig)
            request.measureUnit = this.units.type

            // save cuurent config to restore it later if necessary
            this.saveCurrentMotor(Object.assign({ }, request))

            delete request.grainType
            request = Object.assign(request, request.grainConfig)
            delete request.grainConfig

            request.grainType = this.getGrainType()

            return request
        },
        loadForm(formData = {}, extraConfig = this.getDefaultAdvanceConfig()) {
            this.extraConfig = extraConfig
            this.formValue = formData
            this.$refs.formJSRM.resetValidation()
        },
        getMotorName() {
            if (this.formValue.name) {
                return this.formValue.name
            }
            return 'Meteor-simulation'
        },
        reset() {
            this.formValue = {}
            this.extraConfig = this.getDefaultAdvanceConfig()
            this.$refs.formJSRM.resetValidation()
            this.$emit('reset')
        },
        disabledControls(disabled) {
            this.disabledButtons = disabled
        }
    }
}
</script>

<style scoped>
    .run-toolbar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-top: 16px;
        border-top: 1px solid var(--meteor-border);
    }
    .run-toolbar__submit {
        flex: 1;
    }
</style>
