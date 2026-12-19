<template>
    <v-dialog v-model="dialog" fullscreen :scrim="false" transition="dialog-bottom-transition">
        <v-card>
            <v-card-title class="dialog-title">
                <v-btn
                    id="closePropellantEditor"
                    variant="tonal"
                    density="compact"
                    :disabled="loading"
                    icon="mdi-close"
                    @click="dialog = false" />
                {{ $t('propellantEditor.title') }}
            </v-card-title>
            <v-card-text v-if="dialog">
                <v-container fluid align="center">
                    <v-col>
                        <v-form ref="formCustomPropellant">
                            <v-col lg="6">
                                <v-row no-gutters>
                                    <v-text-field id="propellantName" v-model="propellant.name" variant="filled"
                                                  :label="$t('propellantEditor.name')" :rules="nameRule" />
                                </v-row>
                                <v-textarea
                                    id="propellantDescription"
                                    v-model="propellant.description"
                                    variant="filled"
                                    :label="$t('common.description')"
                                    :rules="descriptionRule" />
                                <v-row>
                                    <v-text-field id="k" v-model="propellant.k" class="custom-prop-element"
                                                  :label="$t('propellantEditor.specificHeatRatio')" :rules="numericGreater0Rules" step="0.01" />
                                    <v-text-field id="density" v-model="propellant.density"
                                                  class="custom-prop-element" :suffix="units.densityUnit"
                                                  :label="$t('propellantEditor.density')" :rules="numericGreater0Rules"
                                                  step="0.01" />
                                    <v-text-field id="molarMass" v-model="propellant.molarMass" class="custom-prop-element"
                                                  :label="$t('propellantEditor.molarMass')" :hint="$t('propellantEditor.molarMassHint')"
                                                  suffix="kg/kmol" :rules="numericGreater0Rules"
                                                  step="0.01" />
                                </v-row>
                                <v-col>
                                    <v-row>
                                        <v-switch
                                            id="complexBurnRate-switch"
                                            v-model="useComplexBurnRate"
                                            hide-details
                                            color="primary"
                                            :label="$t('propellantEditor.useComplexBurnRate')" />
                                    </v-row>
                                    <v-row>
                                        <v-text-field v-if="!useComplexBurnRate" id="burnRateCoefficient"
                                                      v-model="propellant.burnRateCoefficient"
                                                      :label="$t('propellantEditor.burnRateCoefficient')"
                                                      :rules="numericGreater0Rules" step="0.01"
                                                      class="custom-prop-element" />
                                        <v-text-field v-if="!useComplexBurnRate" id="pressureExponent"
                                                      v-model="propellant.pressureExponent" persistent-hint
                                                      :label="$t('propellantEditor.pressureExponent')"
                                                      :rules="numericGreater0Rules" step="0.01"
                                                      class="custom-prop-element" />
                                        <complex-burn-rate-datas v-show="useComplexBurnRate" ref="burnRateDataEditor"
                                                                 :units="units" />
                                    </v-row>
                                    <v-row>
                                        <v-col>
                                            <v-switch
                                                id="chamberTemperature-switch"
                                                v-model="useChamberTemperature"
                                                hide-details
                                                color="primary"
                                                :label="$t('propellantEditor.setChamberTemperature')" />

                                            <v-row>
                                                <v-text-field v-show="!useChamberTemperature" id="cstar"
                                                              v-model="propellant.cstar" class="custom-prop-element"
                                                              :label="$t('propellantEditor.cstar')" :suffix="units.speedUnit"
                                                              :rules="numericGreater0Rules" step="0.01" />
                                                <v-text-field v-show="useChamberTemperature" id="chamberTemperature"
                                                              v-model="propellant.chamberTemperature" class="custom-prop-element"
                                                              suffix="K"
                                                              :label="$t('propellantEditor.chamberTemperature')"
                                                              :rules="numericGreater0Rules" step="0.01" />
                                            </v-row>
                                        </v-col>
                                        <v-col>
                                            <v-switch
                                                id="k2ph-switch"
                                                v-model="useK2ph"
                                                hide-details
                                                color="primary"
                                                :label="$t('propellantEditor.useK2ph')" />
                                            <v-row>
                                                <v-text-field v-show="useK2ph" id="k2ph" v-model="propellant.k2ph"
                                                              class="custom-prop-element" label="k2ph"
                                                              :hint="$t('propellantEditor.k2phHint')" :rules="numericGreater0Rules"
                                                              step="0.01" />
                                            </v-row>
                                        </v-col>
                                    </v-row>
                                    <v-col>
                                        <v-alert v-model="showError" type="error" closable variant="outlined">
                                            {{ errorMessage }}
                                        </v-alert>
                                    </v-col>
                                    <div class="text-right">
                                        <v-btn
                                            id="closePropellantEditor"
                                            class="mr-4"
                                            :disabled="loading"
                                            @click="dialog = false">
                                            {{ $t('common.close') }}
                                        </v-btn>
                                        <v-btn
                                            id="savePropellant"
                                            color="primary"
                                            class="mr-4"
                                            :loading="loading"
                                            @click="savePropellant()">
                                            {{ $t('common.save') }}
                                        </v-btn>
                                    </div>
                                </v-col>
                            </v-col>
                        </v-form>
                    </v-col>
                </v-container>
            </v-card-text>
        </v-card>
    </v-dialog>
</template>

<script>
import { validatePropellant } from '../../modules/customPropellant.mjs'
import {
    greaterThanRule,
    requiredRule,
    stringMaxLengthRule,
    stringRequiredMaxLengthRule
} from '../../modules/formValidationRules.mjs'
import ComplexBurnRateDatas from '../propellant/ComplexBurnRateDatas.vue'
import { nextTick } from 'vue'
import Axios from 'axios'
import { getUnit, SI_UNITS } from '@/modules/computationUtils.mjs'
import { mapState } from 'pinia'
import { useCustomPropellantsStore } from '@/stores/customPropellants.js'

export default {
    name: 'PropellantEditor',
    components: { ComplexBurnRateDatas },
    emits: ['propellantCommit'],
    data() {
        return {
            dialog: false,
            propellant: {},
            useK2ph: false,
            useChamberTemperature: false,
            useComplexBurnRate: false,
            numericGreater0Rules: greaterThanRule(0),
            nameRule: [ ...stringRequiredMaxLengthRule(256), this.checkNamesExists ],
            descriptionRule: stringMaxLengthRule(1000),
            requiredRules: requiredRule,
            loading: false,
            showError: false,
            errorMessage: null,
            units: getUnit(SI_UNITS)
        }
    },
    computed: {
        ...mapState(useCustomPropellantsStore, ['customPropellants'])
    },
    watch: {
        useComplexBurnRate(newValue) {
            if (newValue) {
                this.propellant.burnRateCoefficient = null
                this.propellant.pressureExponent = null
            } else {
                this.burnRateDataSet = null
            }
        },
        useChamberTemperature(newValue) {
            if (newValue) {
                this.propellant.cstar = null
            } else {
                this.propellant.chamberTemperature = null
            }
        },
        useK2ph(newValue) {
            if (!newValue) {
                this.propellant.k2ph = null
            }
        }
    },
    methods: {
        checkNamesExists(fieldValue) {
            if (fieldValue) {
                const length = this.customPropellants
                    .filter(propellant => (!this.propellant.id || propellant.id !== this.propellant.id) && propellant.name === fieldValue).length
                return length !== 0 ? this.$t('propellantEditor.nameExists') : true
            } else {
                return true
            }
        },
        show(customPropellant, show = true) {
            this.loading = false
            // METEOR only uses metric units
            this.propellant = { ...(customPropellant || {}), unit: SI_UNITS }

            this.useK2ph = !!this.propellant.k2ph
            this.useChamberTemperature = !!this.propellant.chamberTemperature
            this.useComplexBurnRate = !!this.propellant.burnRateDataSet
            this.dialog = show

            nextTick(() => {
                if (this.useComplexBurnRate) {
                    this.$refs.burnRateDataEditor.loadBurnRateDataSet(this.propellant.burnRateDataSet)
                }
            })
        },
        savePropellant() {
            this.propellant.burnRateDataSet = this.useComplexBurnRate ? this.$refs.burnRateDataEditor.getBurnRateDataSet() : null

            const hasName = this.propellant.name == null || this.propellant.name === ''
            this.propellant.name = hasName ? this.$t('propellantEditor.defaultName') : this.propellant.name

            let checkNameAndDescription = true
            this.nameRule.forEach(rule => { checkNameAndDescription = checkNameAndDescription && (rule(this.propellant.name) === true) })
            this.descriptionRule.forEach(rule => { checkNameAndDescription = checkNameAndDescription && (rule(this.propellant.description) === true) })

            if (checkNameAndDescription && validatePropellant(this.propellant) && !!this.propellant.unit) {
                const name = this.propellant.name
                const description = this.propellant.description
                const me = this
                const unit = this.propellant.unit
                delete this.propellant.unit
                delete this.propellant.name
                delete this.propellant.description
                const request = { name: name, description: description, unit: unit, json: JSON.stringify(this.propellant) }
                this.loading = true
                if (this.propellant.id) {
                    Axios.put(`/propellants/${this.propellant.id}`, request)
                        .then(() => {
                            me.$emit('propellantCommit')
                            me.dialog = false
                        })
                        .catch((error) => {
                            this.errorMessage = this.$t('propellantEditor.saveFailed')
                            this.showError = true
                            setTimeout(() => { this.showError = false }, 5000)
                            console.error(error)
                        })
                } else {
                    Axios.post(`/propellants`, request)
                        .then(function() {
                            me.$emit('propellantCommit')
                            me.dialog = false
                        })
                        .catch((error) => {
                            if (error.response.status === 409) {
                                this.errorMessage = this.$t('propellantEditor.duplicateName')
                                this.showError = true
                                setTimeout(() => { this.showError = false }, 5000)
                                console.error('propellant name duplication')
                            } else {
                                this.errorMessage = this.$t('propellantEditor.saveFailed')
                                this.showError = true
                                setTimeout(() => { this.showError = false }, 5000)
                                console.error(error)
                            }
                        })
                        .finally(() => { this.loading = false })
                }
            } else {
                this.errorMessage = this.$t('propellantEditor.formInvalid')
                this.showError = true
                setTimeout(() => { this.showError = false }, 3000)
                this.$refs.formCustomPropellant.validate()
                if (this.useComplexBurnRate) {
                    this.$refs.burnRateDataEditor.validate()
                }
            }
        }
    }
}
</script>

<style lang="scss" scoped>
    .custom-prop-element {
        width: 200px;
        margin: 10px 10px;
        flex-grow: 0 !important;
        max-width: 250px;
        padding: 5px 0;
    }
</style>
