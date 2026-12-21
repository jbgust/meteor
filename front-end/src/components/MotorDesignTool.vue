<template xmlns:v-slot="http://www.w3.org/1999/XSL/Transform">
    <v-layout full-height class="design-tool">
        <v-container fluid>
            <v-row class="align-start">
                <v-col xl="3" lg="3" md="5">
                    <v-card>
                        <div v-if="!demo" class="form-toolbar">
                            <div class="form-toolbar__group">
                                <v-tooltip location="top">
                                    <template #activator="{ props }">
                                        <v-btn id="btnNewMotor" icon="mdi-file-plus-outline" v-bind="props" size="small" density="comfortable" variant="text" color="primary" @click="resetAll" />
                                    </template>
                                    <span>{{ $t('tool.newMotor') }}</span>
                                </v-tooltip>
                                <v-tooltip location="top">
                                    <template #activator="{ props }">
                                        <v-btn id="btnDuplicateMotor" icon="mdi-content-duplicate" v-bind="props" size="small" density="comfortable" variant="text" color="primary" @click="duplicateMotor" />
                                    </template>
                                    <span>{{ $t('tool.duplicate') }}</span>
                                </v-tooltip>
                                <v-tooltip location="top">
                                    <template #activator="{ props }">
                                        <v-btn id="btnSaveMotor" icon="mdi-content-save-outline" v-bind="props" :loading="saveLoading" size="small" density="comfortable" variant="text" color="primary" @click="saveMotor" />
                                    </template>
                                    <span>{{ $t('common.save') }}</span>
                                </v-tooltip>
                                <v-tooltip location="top">
                                    <template #activator="{ props }">
                                        <v-btn id="btnOpenMotor" icon="mdi-folder-open-outline" v-bind="props" size="small" density="comfortable" variant="text" color="primary" @click="$refs.motorSelect.show()" />
                                    </template>
                                    <span>{{ $t('tool.openMotor') }}</span>
                                </v-tooltip>
                            </div>
                            <v-spacer />

                            <v-tooltip location="bottom">
                                <template #activator="{ props }">
                                    <v-btn id="btnHelp" icon="mdi-book-open-variant" v-bind="props" size="small" density="comfortable" variant="tonal" color="primary" @click="$refs.helpDialog.show()" />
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
                            {{ errorMessage }}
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

                        <div v-if="demo" class="demo-banner">
                            <div class="demo-banner__text"><v-icon size="18">mdi-play-circle-outline</v-icon> {{ $t('tool.demoBanner') }}</div>
                            <v-btn block :to="'/motorDesign'" color="accent" variant="flat" data-cy="tryIt" append-icon="mdi-arrow-right">{{ $t('tool.tryIt') }}</v-btn>
                        </div>
                        <solid-rocket-motor ref="form" :units="units" @computation-success="loadResult" @reset="formReset" @show-documentation="$refs.helpDialog.show()" />

                    </v-card>
                </v-col>
                <v-col v-show="hasResult" xl="9" lg="9" md="7">
                    <v-card>
                        <div id="performanceInfosToolbar" class="result-header">
                            <div>
                                <div class="meteor-eyebrow">{{ $t('tool.results') }}</div>
                                <h2 class="result-title">{{ $t('tool.motorPerformance') }}</h2>
                            </div>
                            <v-spacer />
                            <v-btn class="tooglePerf" variant="tonal" color="primary" size="small"
                                   :icon="showPerformanceInfo ? 'mdi-chevron-up' : 'mdi-chevron-down'"
                                   :aria-label="showPerformanceInfo ? $t('tool.hidePerformance') : $t('tool.showPerformance')"
                                   @click="showPerformanceInfo = !showPerformanceInfo" />
                        </div>
                        <v-card-text v-show="showPerformanceInfo" class="pt-2">
                            <performance-info ref="performanceResult" :units="units" />
                            <!-- Actions -->
                            <div class="result-actions">
                                <v-tooltip location="bottom">
                                    <template #activator="{ props }">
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
                                    <template #activator="{ props }">
                                        <v-switch
                                            v-bind="props"
                                            v-model="showComparison"
                                            :label="$t('tool.compareMotors')"
                                            density="compact"
                                            color="primary"
                                            hide-details
                                        />
                                    </template>
                                    <span>{{ $t('tool.compareTooltip') }}</span>
                                </v-tooltip>
                                <v-tooltip v-if="showUseRefBtn" location="bottom">
                                    <template #activator="{ props }">
                                        <v-btn
                                            v-bind="props"
                                            :color="useAsRef ? 'orange':'primary'"
                                            density="compact"
                                            variant="tonal"
                                            value="useAsRef"
                                            @mouseup="toggleUseAsRef()"
                                        >
                                            <v-icon v-if="useAsRef" start>
                                                mdi-delete
                                            </v-icon>
                                            <v-icon v-else start>
                                                mdi-tag
                                            </v-icon>
                                            {{ useAsRef ? $t('tool.removeReference') : $t('tool.useAsReference') }}</v-btn>
                                    </template>
                                    <span>{{ $t('tool.referenceTooltip') }}</span>
                                </v-tooltip>
                                <v-spacer />
                                <export-rasp ref="rasp" :units="units" />
                                <nozzle-design ref="nozzleDesign" v-model="nozzleDesignValue" :units="units" />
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
                        <thrust-graphical-result :units="units" :file-prefix="chartFilePrefix" />
                    </v-card>
                </v-col>
            </v-row>
            <help-dialog ref="helpDialog" />
            <motor-select ref="motorSelect" @load-motor="loadMotor" />
        </v-container>
    </v-layout>
</template>

<script>
import { defineAsyncComponent, nextTick } from 'vue'
import SolidRocketMotor from './SolidRocketMotor.vue'
import HelpDialog from './motor/HelpDialog.vue'
import PerformanceInfo from './result/PerformanceInfo.vue'
import { demoForm, demoFormRequest, demoResultData, defaultAdvanceConfig } from '../modules/dataDemo.mjs'
import {
    validateImportVersion3,
    LAST_VERSION
} from '../modules/importValidator.mjs'
import NozzleDesign from './result/NozzleDesign.vue'
import { cloneMotor, getUnit, SI_UNITS } from '../modules/computationUtils.mjs'
import ExportRasp from './result/ExportRASPForm.vue'
import MotorSelect from '@/components/motor/MotorSelect.vue'
import Axios from 'axios'
import { extractIdFromHateoasResponse, scrollToElement } from '@/modules/utils.mjs'
import { mapActions, mapState } from 'pinia'
import { useComputationStore } from '@/stores/computation.js'

// ECharts is loaded with the chart, after the form: the form is displayed at once
const ThrustGraphicalResult = defineAsyncComponent(() => import('./result/ThrustGraphicalResult.vue'))
// motor being designed, kept in the browser: it is displayed again when coming back to the page
export const DRAFT_STORAGE_KEY = 'meteor-motor-design'

export default {
    name: 'MotorDesignTool',
    components: { MotorSelect, ExportRasp, NozzleDesign, PerformanceInfo, ThrustGraphicalResult, SolidRocketMotor, HelpDialog },
    props: {
        demo: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            // name of the files exported from the chart: the name of the computed motor
            chartFilePrefix: 'METEOR',
            errorMessage: null,
            hasResult: false,
            demoForm: Object.assign({}, demoForm),
            demoResultData: Object.assign({}, demoResultData),
            displayImportError: false,
            nozzleDesignValue: { convergenceAngle: 60, divergenceAngle: 24 },
            showPerformanceInfo: true,
            // METEOR only uses metric units
            unitSelected: SI_UNITS,
            importInProgress: false,
            motorId: null,
            saveLoading: false,
            displaySuccess: false,
            successMessage: null,
            showUseRefBtn: false,
            // request of the displayed results, kept with the draft for the RASP export
            lastRequest: null
        }
    },
    computed: {
        disabledPrevious() {
            const previousMotors = this.previousMotors
            return !(previousMotors.length > 1 && !!previousMotors[1])
        },
        ...mapState(useComputationStore, ['useAsRef', 'previousMotors', 'compareWithPrevious', 'currentComputation', 'demoComputation']),
        showComparison: {
            get() {
                return this.compareWithPrevious
            },
            set(value) {
                this.showUseRefBtn = value
                nextTick(() => { this.setCompareWithPrevious(value) })
            }
        },
        units() {
            return getUnit(this.unitSelected)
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
            if (newValue) {
                // the page is reused for the demo: keep the motor of the user first
                this.writeDraft()
            } else if (newValue !== undefined) {
                // if leave demo
                this.hasResult = false
                this.$refs.form.disabledControls(false)
                if (!this.restoreDraft()) {
                    this.$refs.form.loadForm()
                }
                this.importInProgress = true
                nextTick(() => {
                    this.importInProgress = false
                })
            }
        }
    },
    mounted() {
        if (this.demo) {
            this.$refs.form.disabledControls(true)
            this.$refs.form.loadForm(this.demoForm)
            this.unitSelected = SI_UNITS
            this.setCurrentComputation(this.demoResultData, true)
            this.loadResult(undefined, false)
        } else {
            // a motor opened from another screen replaces the draft, unless it is the motor of the draft
            const motorId = this.$route?.query?.motorId
            if (motorId && this.readDraft()?.motorId === motorId) {
                this.$router.replace({ query: {} })
                this.restoreDraft()
            } else if (motorId) {
                this.openMotorFromUrl()
            } else {
                this.restoreDraft()
            }
        }
        // closing or reloading the tab does not unmount the page
        window.addEventListener('pagehide', this.saveDraft)
    },
    beforeUnmount() {
        window.removeEventListener('pagehide', this.saveDraft)
        this.saveDraft()
    },
    methods: {
        ...mapActions(useComputationStore, ['setCurrentComputation', 'switchResults', 'setCurrentMotorId', 'setCompareWithPrevious', 'toggleUseAsRef']),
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
        saveDraft() {
            if (!this.demo) {
                this.writeDraft()
            }
        },
        writeDraft() {
            const form = this.$refs.form
            if (!form) return
            try {
                localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
                    form: form.formValue,
                    extraConfig: form.extraConfig,
                    motorId: this.motorId,
                    nozzleDesign: this.nozzleDesignValue,
                    showPerformanceInfo: this.showPerformanceInfo,
                    hasResult: this.hasResult,
                    request: this.hasResult ? this.lastRequest : null
                }))
            } catch (error) {
                // localStorage unavailable (blocked cookies) or full: the draft is not kept
                console.error(error)
            }
        },
        readDraft() {
            try {
                const draft = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY))
                return draft?.form ? draft : null
            } catch {
                return null
            }
        },
        // displays again the motor being designed, as it was when leaving the page
        restoreDraft() {
            const draft = this.readDraft()
            if (!draft) return false
            const form = this.$refs.form
            form.loadForm(draft.form, draft.extraConfig || form.getDefaultAdvanceConfig())
            this.motorId = draft.motorId || null
            if (draft.nozzleDesign) {
                this.nozzleDesignValue = draft.nozzleDesign
            }
            this.showPerformanceInfo = draft.showPerformanceInfo !== false
            if (draft.hasResult) {
                if (this.currentComputation && !this.demoComputation && draft.request) {
                    // same session: the store still holds the results, displayed as they were
                    nextTick(() => this.loadResult(draft.request, false))
                } else {
                    // after a reload, the results are computed again
                    this.importInProgress = true
                    nextTick(() => {
                        form.runComputation()
                        this.importInProgress = false
                    })
                }
            }
            return true
        },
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
            this.loadMotor(cloneMotor(this.previousMotors[0]))
            setTimeout(() => { this.$refs.form.showLoadingOverlay(false) }, 500)
        },
        loadMotor(loadedConfig, missingPropellant = false, scope = this) {
            if (loadedConfig.measureUnit && loadedConfig.measureUnit !== SI_UNITS) {
                scope.errorMessage = scope.$t('tool.imperialNotSupported', { name: loadedConfig.name })
                scope.displayImportError = true
            } else if (validateImportVersion3(loadedConfig)) {
                this.motorId = loadedConfig.id
                scope.importInProgress = true
                scope.displayImportError = false

                if (missingPropellant) {
                    scope.propellantUnknown()
                }

                scope.hasResult = false
                scope.$refs.form.loadForm(loadedConfig, loadedConfig.extraConfig)
                scope.nozzleDesignValue = loadedConfig.nozzleDesign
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
        loadResult(request, scroll = true) {
            if (!this.demo) {
                this.$refs.rasp.setComputationRequest(this.$refs.form.getGrainType(), request)
            } else {
                const demoRequest = demoFormRequest
                demoRequest.extraConfig = defaultAdvanceConfig
                this.$refs.rasp.setComputationRequest(this.$refs.form.getGrainType(), demoRequest)
            }

            this.displayImportError = false
            this.lastRequest = request || null
            this.chartFilePrefix = this.$refs.form.getMotorName()
            this.hasResult = true
            if (!scroll) return
            nextTick(() => {
                scrollToElement('performanceInfosToolbar')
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
    #performanceInfosToolbar {
        /* below the 64px app bar when scrolled to after a computation */
        scroll-margin-top: 80px;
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
