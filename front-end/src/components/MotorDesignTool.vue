<template xmlns:v-slot="http://www.w3.org/1999/XSL/Transform">
    <v-layout full-height class="design-tool">
    <v-container fluid>
        <v-row class="align-start">
            <v-col xl="3" lg="3" md="5">
                <v-card>
                    <div class="form-toolbar" v-if="!demo">
                        <div class="form-toolbar__group">
                            <v-tooltip location="top">
                                <template v-slot:activator="{ props }">
                                    <v-btn id="btnNewMotor" icon="mdi-file-plus-outline" v-bind="props" @click="resetAll" size="small" density="comfortable" variant="text" color="primary">
                                    </v-btn>
                                </template>
                                <span>{{ $t('tool.newMotor') }}</span>
                            </v-tooltip>
                            <v-tooltip location="top">
                                <template v-slot:activator="{ props }">
                                    <v-btn id="btnDuplicateMotor" icon="mdi-content-duplicate" v-bind="props" @click="duplicateMotor" size="small" density="comfortable" variant="text" color="primary">
                                    </v-btn>
                                </template>
                                <span>{{ $t('tool.duplicate') }}</span>
                            </v-tooltip>
                            <v-tooltip location="top">
                                <template v-slot:activator="{ props }">
                                    <v-btn id="btnSaveMotor" icon="mdi-content-save-outline" v-bind="props" @click="saveMotor" :loading="saveLoading" size="small" density="comfortable" variant="text" color="primary">
                                    </v-btn>
                                </template>
                                <span>{{ $t('common.save') }}</span>
                            </v-tooltip>
                            <v-tooltip location="top">
                                <template v-slot:activator="{ props }">
                                    <v-btn id="btnOpenMotor" icon="mdi-folder-open-outline" v-bind="props" @click="$refs.motorSelect.show()" size="small" density="comfortable" variant="text" color="primary">
                                    </v-btn>
                                </template>
                                <span>{{ $t('tool.openMotor') }}</span>
                            </v-tooltip>
                        </div>
                        <v-btn-toggle
                            v-model="unitSelected"
                            density="compact"
                            divided
                            variant="outlined"
                            class="unit-toggle"
                            color="primary"
                            mandatory>
                            <v-btn :value="siUnits" size="x-small">
                                {{ $t('tool.metric') }}
                            </v-btn>
                            <v-btn :value="imperialUnits" size="x-small">
                                {{ $t('tool.imperial') }}
                            </v-btn>
                        </v-btn-toggle>

                        <v-spacer></v-spacer>

                        <v-tooltip location="bottom">
                            <template v-slot:activator="{ props }">
                                <v-btn id="btnHelp" icon="mdi-book-open-variant" v-bind="props" @click="$refs.helpDialog.show()" size="small" density="comfortable" variant="tonal" color="primary">
                                </v-btn>
                            </template>
                            <span>{{ $t('tool.documentation') }}</span>
                        </v-tooltip>
                    </div>

                    <v-alert
                        :model-value="displayImportError"
                        class="mx-4 mt-3"
                        closable
                        border="start"
                        density="compact"
                        type="warning"
                        icon="mdi-alert-box-outline">
                        {{errorMessage}}
                    </v-alert>
                    <v-alert
                        :model-value="displaySuccess"
                        class="mx-4 mt-3"
                        density="compact"
                        type="success"
                        border="start"
                        icon="mdi-alert-box-outline">
                        {{ successMessage }}
                    </v-alert>

                    <v-alert
                        :model-value="displayDefaultUnitInfo"
                        color="info"
                        class="mx-4 mt-3"
                        border="start"
                        closable
                        icon="mdi-alert-box-outline">
                        {{ $t('tool.defaultUnitInfo') }}
                    </v-alert>

                    <v-alert
                        class="mx-4 mt-3"
                        border="start"
                        :model-value="displayUnitInfo"
                        type="info"
                    >
                        <span v-html="$t('tool.unitChangeInfo')"></span>
                    </v-alert>

                    <div v-if="demo" class="demo-banner">
                        <div class="demo-banner__text"><v-icon size="18">mdi-play-circle-outline</v-icon> {{ $t('tool.demoBanner') }}</div>
                        <v-btn block :to="'/motorDesign'" color="accent" variant="flat" data-cy="tryIt" append-icon="mdi-arrow-right">{{ $t('tool.tryIt') }}</v-btn>
                    </div>
                    <solid-rocket-motor ref="form" :units="units" @computation-success="loadResult" @reset="formReset" @showDocumentation="$refs.helpDialog.show()"/>

                </v-card>
            </v-col>
            <v-col xl="9" lg="9" md="7" v-show="hasResult">
                    <v-card>
                        <div class="result-header" id="performanceInfosToolbar">
                            <div>
                                <div class="meteor-eyebrow">{{ $t('tool.results') }}</div>
                                <h2 class="result-title">{{ $t('tool.motorPerformance') }}</h2>
                            </div>
                            <v-spacer></v-spacer>
                            <v-btn class="tooglePerf" variant="tonal" color="primary" size="small"
                                   :icon="showPerformanceInfo ? 'mdi-chevron-up' : 'mdi-chevron-down'"
                                   :aria-label="showPerformanceInfo ? $t('tool.hidePerformance') : $t('tool.showPerformance')"
                                   @click="showPerformanceInfo = !showPerformanceInfo">
                            </v-btn>
                        </div>
                        <v-card-text v-show="showPerformanceInfo" class="pt-2">
                            <performance-info :units="units" ref="performanceResult"/>
                            <!-- Actions -->
                            <div class="result-actions">
                                <v-tooltip location="bottom">
                                    <template v-slot:activator="{ props }">
                                        <v-btn v-bind="props" id="btnMotorRevert" variant="tonal" color="info" density="comfortable"
                                               :disabled="disabledPrevious" @click="restoreLastMotor">
                                            <v-icon>
                                                mdi-undo-variant
                                            </v-icon>
                                        </v-btn>
                                    </template>
                                    <span>{{ $t('tool.restoreLast') }}</span>
                                </v-tooltip>
                                <v-tooltip location="bottom">
                                    <template v-slot:activator="{ props }">
                                        <v-switch
                                            v-bind="props"
                                            :label="$t('tool.compareMotors')"
                                            density="compact"
                                            color="primary"
                                            hide-details
                                            v-model="showComparison"
                                        ></v-switch>
                                    </template>
                                    <span>{{ $t('tool.compareTooltip') }}</span>
                                </v-tooltip>
                                <v-tooltip location="bottom"  v-if="showUseRefBtn">
                                    <template v-slot:activator="{ props }">
                                        <v-btn
                                            v-bind="props"
                                            :color="useAsRef ? 'orange':'primary'"
                                            density="compact"
                                            @mouseup="toggleUseAsRef()"
                                            variant="tonal"
                                            value="useAsRef"
                                        >
                                            <v-icon start v-if="useAsRef">
                                                mdi-delete
                                            </v-icon>
                                            <v-icon start v-else>
                                                mdi-tag
                                            </v-icon>
                                            {{ useAsRef ? $t('tool.removeReference') : $t('tool.useAsReference') }}</v-btn>
                                    </template>
                                    <span>{{ $t('tool.referenceTooltip') }}</span>
                                </v-tooltip>
                                <v-spacer></v-spacer>
                                <export-rasp ref="rasp" :units="units"></export-rasp>
                                <nozzle-design v-model="nozzleDesignValue" ref="nozzleDesign" :units="units"></nozzle-design>
                            </div>
                        </v-card-text>
                    </v-card>

                <v-card class="mt-4 chart-card">
                    <div class="result-header pb-0">
                        <div>
                            <div class="meteor-eyebrow">{{ $t('tool.simulation') }}</div>
                            <h2 class="result-title">{{ $t('tool.thrustCurve') }}</h2>
                        </div>
                    </div>
                    <thrust-graphical-result :units="units" ref="thrustGraphicalResult"/>
                </v-card>
                </v-col>
        </v-row>
        <help-dialog ref="helpDialog"></help-dialog>
        <motor-select @loadMotor="loadMotor" ref="motorSelect"/>
    </v-container>
    </v-layout>
</template>

<script>
import { nextTick } from 'vue'
import SolidRocketMotor from './SolidRocketMotor.vue'
import ThrustGraphicalResult from './result/ThrustGraphicalResult.vue'
import HelpDialog from './motor/HelpDialog.vue'
import PerformanceInfo from './result/PerformanceInfo.vue'
import { demoForm, demoFormRequest, demoResultData, defaultAdvanceConfig } from '../modules/dataDemo.mjs'
import {
    validateImportVersion3,
    LAST_VERSION
} from '../modules/importValidator.mjs'
import NozzleDesign from './result/NozzleDesign.vue'
import {
    cloneMotor,
    getSelectedUnit,
    getSelectedUnitOrSI, getUnit,
    hasSelectedUnits, IMPERIAL_UNITS,
    setSelectedUnits,
    SI_UNITS
} from '../modules/computationUtils.mjs'
import ExportRasp from './result/ExportRASPForm.vue'
import MotorSelect from '@/components/motor/MotorSelect.vue'
import Axios from 'axios'
import { extractIdFromHateoasResponse, scrollToElement } from '@/modules/utils.mjs'
import { mapGetters, mapMutations } from 'vuex'

export default {
    name: 'motor-design-tool',
    components: { MotorSelect, ExportRasp, NozzleDesign, PerformanceInfo, ThrustGraphicalResult, SolidRocketMotor, HelpDialog },
    props: {
        demo: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            errorMessage: null,
            hasResult: false,
            demoForm: Object.assign({}, demoForm),
            demoResultData: Object.assign({}, demoResultData),
            displayImportError: false,
            displayUnitInfo: false,
            displayDefaultUnitInfo: !hasSelectedUnits(),
            nozzleDesignValue: { convergenceAngle: 60, divergenceAngle: 24 },
            showPerformanceInfo: true,
            unitSelected: getSelectedUnitOrSI(),
            importInProgress: false,
            siUnits: SI_UNITS,
            imperialUnits: IMPERIAL_UNITS,
            motorId: null,
            saveLoading: false,
            displaySuccess: false,
            successMessage: null,
            showUseRefBtn: false
        }
    },
    mounted() {
        if (this.demo) {
            this.$refs.form.disabledControls(true)
            this.$refs.form.loadForm(this.demoForm)
            this.unitSelected = SI_UNITS
            this.setCurrentComputation(this.demoResultData)
            this.loadResult()
        } else {
            this.unitSelected = getSelectedUnitOrSI()
            this.openMotorFromUrl()
        }
    },
    methods: {
        ...mapMutations('computation', ['setCurrentComputation', 'switchResults', 'setCurrentMotorId']),
        // link from another screen (rocket design): /motorDesign?motorId=<id>
        openMotorFromUrl() {
            const motorId = this.$route?.query?.motorId
            if (!motorId) return
            this.$router.replace({ query: {} })
            Axios.get('/motors')
                .then(response => {
                    const motor = (response.data?._embedded?.motors || []).find(item => item.id === motorId)
                    if (motor) {
                        this.$refs.motorSelect.loadMotor(motor)
                    } else {
                        this.errorMessage = this.$t('tool.motorNotFound')
                        this.displayImportError = true
                    }
                })
                .catch(error => {
                    console.error(error)
                    this.errorMessage = this.$t('motors.loadFailed')
                    this.displayImportError = true
                })
        },
        ...mapGetters('computation', ['compareWithPrevious', 'previousMotors', 'previousComputation', 'getPreviousMotorComputation', 'previousMotors']),
        ...mapMutations('computation', ['setCompareWithPrevious', 'toggleUseAsRef']),
        exportRASP() {
            this.$refs.form.exportRASP()
        },
        propellantUnknown() {
            this.errorMessage = this.$t('tool.propellantDeleted')
            this.displayImportError = true
            setTimeout(() => {
                this.displayImportError = false
                this.errorMessage = null
            }, 5000)
        },
        resetAll() {
            this.$refs.form.reset()
            this.formReset()
        },
        restoreLastMotor() {
            this.$refs.form.showLoadingOverlay(true)
            this.switchResults()
            this.loadMotor(cloneMotor(this.previousMotors()[0]))
            setTimeout(() => { this.$refs.form.showLoadingOverlay(false) }, 500)
        },
        loadMotor(loadedConfig, missingPropellant = false, scope = this) {
            if (validateImportVersion3(loadedConfig)) {
                this.motorId = loadedConfig.id
                scope.importInProgress = true
                scope.displayImportError = false

                if (missingPropellant) {
                    scope.propellantUnknown()
                }

                scope.hasResult = false
                scope.$refs.form.loadForm(loadedConfig, loadedConfig.extraConfig)
                scope.nozzleDesignValue = loadedConfig.nozzleDesign
                scope.unitSelected = loadedConfig.measureUnit
                // If nextTick is not here, the form will not be valid when call runComputation()
                nextTick(() => {
                    scope.$refs.form.runComputation()
                    scope.importInProgress = false
                })
            } else {
                scope.errorMessage = scope.$t('tool.motorInvalid', { name: loadedConfig.name })
                scope.displayImportError = true
            }
        },
        loadResult(request) {
            // save defaultUnit
            if (!this.demo) {
                setSelectedUnits(this.unitSelected)
                this.$refs.rasp.setComputationRequest(this.$refs.form.getGrainType(), request)
            } else {
                const demoRequest = demoFormRequest
                demoRequest.extraConfig = defaultAdvanceConfig
                this.$refs.rasp.setComputationRequest(this.$refs.form.getGrainType(), demoRequest)
            }

            this.displayDefaultUnitInfo = false

            this.displayImportError = false
            this.displayUnitInfo = false
            this.$refs.thrustGraphicalResult.filePrefix = this.$refs.form.getMotorName()
            this.hasResult = true
            nextTick(() => {
                // location.hash= '#performanceInfosToolbar'
                scrollToElement('runComputationToolbar')
            })
        },
        duplicateMotor() {
            if (this.motorId !== null) {
                this.motorId = null
                this.$refs.form.validateForm(() => this.$refs.form.duplicateMotor())
            }
        },
        saveMotorExecutor() {
            this.errorMessage = null
            this.displayImportError = false
            const dataToExport = {
                version: LAST_VERSION,
                measureUnit: this.unitSelected,
                ...this.$refs.form.buildExport()
            }

            dataToExport.nozzleDesign = this.nozzleDesignValue

            let request = {
                name: dataToExport.name,
                description: dataToExport.description
            }
            delete dataToExport.name
            delete dataToExport.description
            request.json = JSON.stringify(dataToExport)

            this.saveLoading = true
            if (this.motorId) {
                Axios.put(`/motors/${this.motorId}`, request)
                    .then(() => {
                        this.successMessage = this.$t('tool.motorSaved')
                        this.displaySuccess = true
                        setTimeout(() => {
                            this.displaySuccess = false
                        }, 4000)
                    })
                    .catch(() => {
                        this.errorMessage = this.$t('tool.saveFailed')
                        this.displayImportError = true
                    })
                    .finally(() => {
                        this.saveLoading = false
                    })
            } else {
                Axios.post(`/motors`, request)
                    .then((response) => {
                        this.motorId = extractIdFromHateoasResponse(response)
                        this.successMessage = this.$t('tool.motorSaved')
                        this.displaySuccess = true
                        setTimeout(() => {
                            this.displaySuccess = false
                        }, 4000)
                    })
                    .catch((error) => {
                        console.error(error)
                        if (error.response.status === 409) {
                            this.errorMessage = this.$t('tool.duplicateName')
                            this.displayImportError = true
                        } else {
                            this.errorMessage = this.$t('tool.saveFailed')
                            this.displayImportError = true
                        }
                    })
                    .finally(() => {
                        this.saveLoading = false
                    })
            }
        },
        saveMotor() {
            this.$refs.form.validateForm(this.saveMotorExecutor)
        },
        formReset() {
            this.motorId = null
            this.hasResult = false
            this.displayImportError = false
        }
    },
    watch: {
        // the rocket design screen links its motor to the saved motor
        motorId(value) {
            if (!this.demo) {
                this.setCurrentMotorId(value)
            }
        },
        demo(newValue) {
            // if leave demo
            if (newValue !== undefined && !newValue) {
                this.hasResult = false
                this.$refs.form.loadForm()
                this.$refs.form.disabledControls(false)

                // reset the default unit when exit demo
                if (hasSelectedUnits()) {
                    this.unitSelected = getSelectedUnit()
                } else {
                    this.displayDefaultUnitInfo = true
                }

                this.importInProgress = true
                nextTick(() => {
                    this.importInProgress = false
                })
            }
        },
        unitSelected(newValue, oldValue) {
            if (newValue !== oldValue && !this.demo) {
                setSelectedUnits(newValue)
                this.displayDefaultUnitInfo = false
                if (!this.importInProgress) {
                    this.displayUnitInfo = true
                }
            }
        }
    },
    computed: {
        disabledPrevious() {
            const previousMotors = this.previousMotors()
            return !(previousMotors.length > 1 && !!previousMotors[1])
        },
        ...mapGetters('computation', ['useAsRef']),
        showComparison: {
            get() {
                return this.compareWithPrevious()
            },
            set(value) {
                this.showUseRefBtn = value
                nextTick(() => { this.setCompareWithPrevious(value) })
            }
        },
        units() {
            return getUnit(this.unitSelected)
        }
    }
}
</script>

<style lang="css" scoped>
    .design-tool {
        background: rgb(var(--v-theme-background));
    }
    .form-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding: 10px 12px;
        border-bottom: 1px solid var(--meteor-border);
    }
    .form-toolbar__group {
        display: flex;
        gap: 2px;
    }
    .unit-toggle {
        height: 32px !important;
    }
    .demo-banner {
        padding: 16px 16px 0;
    }
    .demo-banner__text {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 10px;
        font-size: .85rem;
        color: rgba(15, 23, 42, .6);
    }
    .result-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 18px 20px 8px;
    }
    .result-title {
        font-size: 1.3rem;
        line-height: 1.2;
        color: #0F172A;
    }
    .result-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px 16px;
        margin-top: 12px;
        padding-top: 14px;
        border-top: 1px solid var(--meteor-border);
    }
    .result-actions :deep(.v-switch) {
        flex: 0 0 auto;
    }
    .chart-card {
        padding-bottom: 8px;
    }
</style>
