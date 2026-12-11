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
                    @click="dialog = false">
                </v-btn>
                {{ $t('propellantEditor.title') }}
            </v-card-title>
            <v-card-text v-if="dialog">
                <v-container fluid align="center">
                    <v-col>
                        <v-form ref="formCustomPropellant">
                            <v-col lg="6">
                                <v-row no-gutters>
                                        <v-select
                                            v-model="propellant.unit"
                                            :items="unitList"
                                            :readonly="!!propellant.id"
                                            :rules="requiredRules"
                                            item-title="text"
                                            @update:model-value="unitChanged"
                                            variant="filled"
:label="$t('propellantEditor.unit')"
                                            class="mr-4"
                                        >
                                        </v-select>
                                        <v-text-field variant="filled" id="propellantName" :label="$t('propellantEditor.name')"
                                                      v-model="propellant.name" :rules="nameRule"/>
                                </v-row>
                                <v-textarea
                                    variant="filled"
                                    id="propellantDescription"
                                    :label="$t('common.description')"
                                    :rules="descriptionRule"
                                    v-model="propellant.description"/>
                                    <v-row>
                                        <v-text-field class="custom-prop-element" id="k" :label="$t('propellantEditor.specificHeatRatio')"
                                                      v-model="propellant.k" :rules="numericGreater0Rules" step="0.01"/>
                                        <v-text-field class="custom-prop-element" id="density"
                                                      :suffix="units.densityUnit" :label="$t('propellantEditor.density')"
                                                      v-model="propellant.density" :rules="numericGreater0Rules"
                                                      step="0.01"/>
                                        <v-text-field class="custom-prop-element" id="molarMass" :label="$t('propellantEditor.molarMass')"
                                                      :hint="$t('propellantEditor.molarMassHint')" suffix="kg/kmol"
                                                      v-model="propellant.molarMass" :rules="numericGreater0Rules"
                                                      step="0.01"/>
                                    </v-row>
                                <v-col>
                                    <v-row>
                                        <v-switch
                                            hide-details
                                            color="primary"
                                            id="complexBurnRate-switch"
                                            v-model="useComplexBurnRate"
                                            :label="$t('propellantEditor.useComplexBurnRate')">
                                        </v-switch>
                                    </v-row>
                                        <v-row>
                                            <v-text-field id="burnRateCoefficient" v-if="!useComplexBurnRate"
                                                          :hint="$t('propellantEditor.burnRateHint')" persistent-hint
                                                          :label="$t('propellantEditor.burnRateCoefficient')"
                                                          v-model="propellant.burnRateCoefficient"
                                                          :rules="numericGreater0Rules" step="0.01"
                                                          class="custom-prop-element"/>
                                            <v-text-field id="pressureExponent" v-if="!useComplexBurnRate"
                                                          persistent-hint :label="$t('propellantEditor.pressureExponent')"
                                                          v-model="propellant.pressureExponent"
                                                          :rules="numericGreater0Rules" step="0.01"
                                                          class="custom-prop-element"/>
                                            <complex-burn-rate-datas v-show="useComplexBurnRate" :units="units"
                                                                     ref="burnRateDataEditor"></complex-burn-rate-datas>
                                        </v-row>
                                    <v-row>
                                        <v-col>
                                            <v-switch
                                                hide-details
                                                id="chamberTemperature-switch"
                                                color="primary"
                                                v-model="useChamberTemperature"
                                                :label="$t('propellantEditor.setChamberTemperature')">
                                            </v-switch>

                                            <v-row>
                                                <v-text-field class="custom-prop-element" id="cstar"
                                                              v-show="!useChamberTemperature" :label="$t('propellantEditor.cstar')"
                                                              :suffix="units.speedUnit" v-model="propellant.cstar"
                                                              :rules="numericGreater0Rules" step="0.01"/>
                                                <v-text-field class="custom-prop-element" id="chamberTemperature"
                                                              v-show="useChamberTemperature" suffix="K"
                                                              :label="$t('propellantEditor.chamberTemperature')"
                                                              v-model="propellant.chamberTemperature"
                                                              :rules="numericGreater0Rules" step="0.01"/>
                                            </v-row>
                                        </v-col>
                                        <v-col>
                                            <v-switch
                                                hide-details
                                                id="k2ph-switch"
                                                v-model="useK2ph"
                                                color="primary"
                                                :label="$t('propellantEditor.useK2ph')">
                                            </v-switch>
                                            <v-row>
                                            <v-text-field class="custom-prop-element" id="k2ph" v-show="useK2ph"
                                                          label="k2ph" :hint="$t('propellantEditor.k2phHint')"
                                                          v-model="propellant.k2ph" :rules="numericGreater0Rules"
                                                          step="0.01"/>
                                            </v-row>
                                        </v-col>
                                    </v-row>
                                    <v-col>
                                        <v-alert type="error" v-model="showError" closable variant="outlined">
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
import { getUnit, IMPERIAL_UNITS, SI_UNITS } from '@/modules/computationUtils.mjs'
import { mapGetters } from 'vuex'

export default {
    name: 'PropellantEditor',
    emits: ['propellantCommit'],
    components: { ComplexBurnRateDatas },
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
        unitList() {
            return [{ value: SI_UNITS, text: this.$t('propellantEditor.metric') }, { value: IMPERIAL_UNITS, text: this.$t('propellantEditor.imperial') }]
        }
    },
    methods: {
        unitChanged() {
            this.units = getUnit(this.propellant.unit)
        },
        checkNamesExists(fieldValue) {
            if (fieldValue) {
                const length = this.customPropellants()
                    .filter(propellant => (!this.propellant.id || propellant.id !== this.propellant.id) && propellant.name === fieldValue).length
                return length !== 0 ? this.$t('propellantEditor.nameExists') : true
            } else {
                return true
            }
        },
        ...mapGetters('customPropellants', ['customPropellants']),
        show(customPropellant, show = true) {
            this.loading = false
            this.propellant = customPropellant || { unit: SI_UNITS }
            this.unitChanged()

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
