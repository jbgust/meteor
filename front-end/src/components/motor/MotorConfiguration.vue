<template xmlns:v-slot="http://www.w3.org/1999/XSL/Transform">
    <v-col class="pa-0">
        <div class="form-section"><v-icon size="18">mdi-rocket-outline</v-icon> {{ $t('motor.section') }}</div>
        <v-text-field id="name" v-model="modelValue.name" variant="outlined" :rules="nameRule" :label="$t('motor.name')" density="compact" />
        <v-textarea
            id="motorDescription"
            v-model="modelValue.description"
            :rules="descriptionRule"
            rows="2"
            :label="$t('common.description')"
            variant="outlined" />


        <div class="form-section"><v-icon size="18">mdi-flask-outline</v-icon> {{ $t('motor.sectionPropellant') }}</div>
        <v-row no-gutters>
            <v-select id="propellantType" v-model="modelValue.propellantId"
                      :label="$t('motor.propellant')"
                      variant="outlined"
                      item-title="text" :hint="`${propellantHint}`"
                      persistent-hint :items="propellants" :rules="requiredRules" density="compact">
                <template #append>
                    <v-tooltip location="bottom">
                        <template #activator="{ props }">
                            <v-btn id="custom-propellant-add" density="compact" variant="text" icon="mdi-progress-wrench" color="primary" v-bind="props" @click="managePropellant" />
                        </template>
                        <span>{{ $t('motor.managePropellant') }}</span>
                    </v-tooltip>
                </template>
            </v-select>

        </v-row>
        <!--        <v-col>-->
        <v-row class="mt-5">
            <v-col>
                <v-text-field id="chamberInnerDiameter" v-model="modelValue.chamberInnerDiameter"
                              :label="$t('motor.chamberDiameter')" :suffix="units.lengthUnit" density="compact" variant="outlined"
                              :rules="chamberDiameterRules" step="0.01" />
                <v-text-field id="chamberLength" v-model="modelValue.chamberLength" :label="$t('motor.chamberLength')" :hint="$t('motor.chamberLengthHint')" density="compact"
                              variant="outlined" :suffix="units.lengthUnit"
                              :rules="chamberLengthRules" step="0.01" />
            </v-col>
            <v-col>
                <v-text-field id="throatDiameter" v-model="modelValue.throatDiameter" :label="$t('motor.throatDiameter')" density="compact" :suffix="units.lengthUnit" variant="outlined" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
        </v-row>
        <v-row class="mt-0">
            <GrainConfigurator :model-value="modelValue" :units="units" @grain-config-change="$emit('resetValidation')" />
        </v-row>
        <!--        </v-col>-->
        <propellant-select ref="dialogPropellant" :units="units" @propellant-deleted="catchDeletedPropellant" />
    </v-col>
</template>

<script>
import {
    requiredRule,
    greaterThanRule,
    integerGreaterThanRule,
    stringRequiredMaxLengthRule, stringMaxLengthRule, rangeRule
} from '@/modules/formValidationRules.mjs'
import GrainConfigurator from './GrainConfigurator.vue'
import { NATIVE_PROPELLANTS } from '@/modules/grainsConstants.mjs'
import { mapActions, mapState } from 'pinia'
import { useCustomPropellantsStore } from '@/stores/customPropellants.js'
import { useMotorsStore } from '@/stores/motors.js'
import PropellantSelect from '@/components/propellant/PropellantSelect.vue'
import { SI_UNITS } from '@/modules/computationUtils.mjs'

export default {
    name: 'MotorConfiguration',
    components: { PropellantSelect, GrainConfigurator },
    props: {
        modelValue: { type: Object, required: true },
        units: { type: Object, required: true }
    },
    emits: ['update:modelValue', 'resetValidation', 'propellantDeleted'],
    data() {
        return {
            propellantType: NATIVE_PROPELLANTS,
            numericGreater0Rules: greaterThanRule(0),
            integerGreater0Rules: integerGreaterThanRule(0),
            requiredRules: requiredRule,
            // nameRule: stringRequiredMaxLengthRule(256),
            nameRule: [...stringRequiredMaxLengthRule(256), this.checkNamesExists],
            descriptionRule: stringMaxLengthRule(1000)
        }
    },
    computed: {
        ...mapState(useCustomPropellantsStore, ['customPropellants']),
        ...mapState(useMotorsStore, ['motors']),
        chamberDiameterRules() {
            return rangeRule(0, this.units.type === SI_UNITS ? 500 : 500 / 2.54)
        },
        chamberLengthRules() {
            return rangeRule(0, this.units.type === SI_UNITS ? 1200 : 1200 / 2.54)
        },
        propellants() {
            let propellants = []
            if (!(this.customPropellants == null || this.customPropellants === undefined)) {
                this.customPropellants
                    .forEach(customPropellant => propellants.push(
                        {
                            value: customPropellant.id,
                            text: customPropellant.name,
                            description: customPropellant.description
                        }))
            }
            NATIVE_PROPELLANTS.forEach(nativePropellant => propellants.push({ ...nativePropellant, text: this.$t(`propellantNames.${nativePropellant.value}`) }))
            return propellants
        },
        propellantHint() {
            const matchingPropellants = this.propellantType.filter(propellant => propellant.value === this.modelValue.propellantId)
            if (matchingPropellants.length === 1 && !!matchingPropellants[0].description && !!matchingPropellants[0].idealDensity) {
                return `${matchingPropellants[0].description} (${matchingPropellants[0].idealDensity})`
            } else {
                return ''
            }
        }
    },
    mounted() {
        this.loadCustomPropellants()
    },
    methods: {
        checkNamesExists(fieldValue) {
            if (fieldValue) {
                const length = this.motors
                    .filter(motor => (!this.modelValue.id || motor.id !== this.modelValue.id) && motor.name === fieldValue)
                    .length
                return length !== 0 ? this.$t('motor.nameExists') : true
            } else {
                return true
            }
        },
        managePropellant() {
            this.$refs.dialogPropellant.show()
        },
        catchDeletedPropellant(propellantId) {
            this.$emit('propellantDeleted', propellantId)
        },
        ...mapActions(useCustomPropellantsStore, ['loadCustomPropellants'])
    }
}
</script>

