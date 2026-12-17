<template>
    <v-layout>
        <v-dialog v-model="dialog" scrollable persistent max-width="350px">
            <v-card>
                <v-card-title class="dialog-title">
                    {{ $t('burnData.title') }}
                </v-card-title>
                <v-card-text>
                    <v-layout>
                        <v-col>
                            <v-form ref="burnRateEditorForm" class="mr-5 ml-5">
                                <v-text-field id="startPressureInput" v-model="burnData.fromPressureIncluded" :label="$t('burnData.fromPressure')" :suffix="units.pressureUnit" :rules="numberRule" />
                                <v-text-field id="endPressureInput" v-model="burnData.toPressureExcluded" :label="$t('burnData.toPressure')" :suffix="units.pressureUnit" :rules="numberRule" :error-messages="endPressureErrorMessage" />
                                <v-text-field id="burnRateCoeffInput" v-model="burnData.burnRateCoefficient" :label="$t('burnData.burnRateCoefficient')" :rules="numberRule" />
                                <v-text-field id="pressureExponentInput" v-model="burnData.pressureExponent" :label="$t('burnData.pressureExponent')" :rules="numberRule" />
                            </v-form>

                        </v-col>
                    </v-layout>
                </v-card-text>
                <v-card-actions>
                    <v-spacer />
                    <v-btn @click="cancel">{{ $t('common.cancel') }}</v-btn>
                    <v-btn id="saveBurnRateDataBtn" color="primary" @click="isFormValid">{{ $t('common.save') }}</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-layout>
</template>

<script>
import { numberRule } from '../../modules/formValidationRules.mjs'
import { nextTick } from 'vue'
export default {
    name: 'BurnDataEditor',
    props: {
        units: { type: Object, required: true }
    },
    emits: ['created'],
    data() {
        return {
            dialog: false,
            burnData: {},
            originalBurnData: {},
            createMode: false,
            numberRule: numberRule()
        }
    },
    computed: {
        endPressureErrorMessage() {
            let errors = []
            if (this.burnData && this.burnData.toPressureExcluded && this.burnData.fromPressureIncluded &&
                parseFloat(this.burnData.fromPressureIncluded) >= parseFloat(this.burnData.toPressureExcluded)) {
                errors.push(this.$t('burnData.toGreaterThanFrom'))
            }
            return errors
        }
    },
    methods: {
        show() {
            this.dialog = true
        },
        add() {
            this.createMode = true
            this.burnData = {}
            this.show()
            nextTick(() => this.$refs.burnRateEditorForm.reset())
        },
        edit(item) {
            this.createMode = false
            this.originalBurnData = item
            this.burnData = { ...item }
            this.show()
        },
        save() {
            if (this.createMode) {
                this.$emit('created', this.burnData)
            } else {
                Object.assign(this.originalBurnData, this.burnData)
            }
            this.dialog = false
        },
        isFormValid() {
            this.$refs.burnRateEditorForm.validate()
                .then(result => {
                    if (result.valid) {
                        this.save()
                    }
                })
        },
        cancel() {
            this.burnData = {}
            this.dialog = false
        }
    }
}
</script>

<style scoped>

</style>
