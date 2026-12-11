<template>
    <v-container>
        <v-form ref="formJSRM">
            <motor-configuration
                v-model="formValue"
                @resetValidation="$refs.formJSRM.resetValidation()"
                @propellantDeleted="catchDeletedPropellant"
                :units="units" ref="motorConfiguration"/>
            <advanced-configuration ref="advanceSettings" v-model="extraConfig" @reset="resetConfig" :units="units"/>

            <grain-preview :model-value="formValue" :units="units"/>

            <div class="run-toolbar" v-if="!disabledButtons" id="runComputationToolbar">
                <v-btn @click="reset" variant="text" prepend-icon="mdi-restore">
                    {{ $t('common.reset') }}
                </v-btn>
                <v-tooltip location="top">
                    <template v-slot:activator="{ props }">
                        <v-btn v-bind="props" @click="$refs.advanceSettings.show()" variant="tonal" color="primary" :aria-label="$t('run.advanced')">
                            <v-icon id="btnAdvancedSettings">mdi-tune-variant</v-icon>
                        </v-btn>
                    </template>
                    <span>{{ $t('run.advanced') }}</span>
                </v-tooltip>
                <v-btn class="run-toolbar__submit" @click="runComputation" color="primary" variant="flat" :loading="loading" prepend-icon="mdi-rocket-launch">
                    {{ $t('run.submit') }}
                </v-btn>
            </div>

            <v-dialog ref="errorModal" max-width="700px" v-model="showError">

                <v-card>
                    <v-card-title class="dialog-title">
                        {{ serverBusy ? $t('run.serverBusyTitle') : $t('run.failed') }}
                    </v-card-title>

                    <v-card-text class="mt-5">
                        <v-alert v-if="serverBusy" id="serverBusyMessage" type="warning" variant="tonal" icon="mdi-timer-sand" :title="errorMessage">
                            {{ errorDetail }}
                        </v-alert>
                        <template v-else>
                        <v-textarea readonly variant="outlined"
                                    v-show="errorDetail == null"
                                    v-model="errorMessage"/>

                        <v-textarea readonly variant="outlined"
                                    :label="errorMessage"
                                    v-show="errorDetail !== null"
                                    v-model="errorDetail"/>
                        </template>
                    </v-card-text>

                    <v-divider></v-divider>

                    <v-card-actions>
                        <v-spacer></v-spacer>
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
                    <v-progress-circular class="align-center" indeterminate size="64" color="accent" width="6"></v-progress-circular>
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
import { C_SLOT, END_BURNER, FINOCYL, HOLLOW, MOON_BURNER, ROD_TUBE, STAR } from '../modules/grainsConstants.mjs'
import { mapGetters, mapMutations } from 'vuex'

export default {
    name: 'solid-rocket-motor',
    emits: ['showDocumentation', 'computation-success', 'reset'],
    components: { MotorConfiguration, AdvancedConfiguration, GrainPreview },
    data() {
        return {
            formValue: { },
            extraConfig: this.getDefaultAdvanceConfig(),
            errorMessage: null,
            errorDetail: null,
            showError: false,
            serverBusy: false,
            disabledButtons: false,
            loading: false
        }
    },
    props: {
        units: Object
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
            let url = '/compute'
            let grainCheck = true
            if (this.getGrainType() === HOLLOW) {
                grainCheck = this.checkMotorDimensions()
            } else if (this.getGrainType() === FINOCYL) {
                grainCheck = true
                url += '/finocyl'
            } else if (this.getGrainType() === STAR) {
                grainCheck = true
                url += '/star'
            } else if (this.getGrainType() === END_BURNER) {
                grainCheck = true
                url += '/endburner'
            } else if (this.getGrainType() === MOON_BURNER) {
                grainCheck = true
                url += '/moonburner'
            } else if (this.getGrainType() === C_SLOT) {
                grainCheck = true
                url += '/cslot'
            } else if (this.getGrainType() === ROD_TUBE) {
                grainCheck = true
                url += '/rodtube'
            }

            return {
                grainCheck: grainCheck,
                url: url
            }
        },
        ...mapMutations('computation', ['setCurrentComputation', 'setPreviousComputation', 'saveCurrentMotor']),
        ...mapGetters('computation', ['currentComputation', 'isPreviousMotorFlagAsReference']),
        runComputationExecutor() {
            const component = this
            let request
            const checkGrainAndGetURL = this.checkGrainAndGetURL()
            if (checkGrainAndGetURL.grainCheck) {
                request = this.buildRequest()
                this.loading = true
                Axios.post(checkGrainAndGetURL.url, request)
                    .then((response) => {
                        if (this.currentComputation()) {
                            this.setPreviousComputation(this.currentComputation())
                        }
                        this.setCurrentComputation(response.data)
                        component.$emit('computation-success', request)
                        component.loading = false
                    })
                    .catch(function(error) {
                        console.error(error)
                        component.loading = false

                        component.serverBusy = !!(error.response && error.response.status === 503)
                        if (component.serverBusy) {
                            // heavy computations queue full: the user only has to try again
                            component.errorMessage = component.$t('run.serverBusy')
                            component.errorDetail = component.$t('run.serverBusyDetail')
                            component.showError = true
                        } else if (!(error.response && error.response.status === 401)) {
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
