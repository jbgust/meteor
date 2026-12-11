<template xmlns:v-slot="http://www.w3.org/1999/XSL/Transform">
        <v-col>
            <v-col>
                <v-alert
                    type="info"
                    closable
                    variant="outlined">
                    <ul style="text-align: left">
                        <li>{{ $t('burnData.infoNoOverlap') }}</li>
                        <li>{{ $t('burnData.infoNotCovered') }}</li>
                        <li>{{ $t('burnData.infoBounds') }}</li>
                    </ul>
                </v-alert>
            </v-col>
            <v-col>
                <v-alert
                    :model-value="showError"
                    color="error"
                    icon="mdi-alert-box-outline"
                    variant="outlined">
                    {{ $t('burnData.invalid') }}
                </v-alert>
            </v-col>

        <burn-data-editor ref="dataEditor" :units="units" @created="addBurnRateData"></burn-data-editor>
        <v-data-table
            :headers="headers"
            :items="burnRateDatas"
            hide-default-footer
            :no-data-text="$t('burnData.noData')"
            class="elevation-1">

            <template v-slot:top>
                <v-toolbar flat color="white">
                    <v-btn @click="openEditor" id="addBurRateDateBtn">
                        <v-icon>mdi-playlist-plus</v-icon>
                        {{ $t('burnData.add') }}
                    </v-btn>
                </v-toolbar>
            </template>
            <template v-slot:item.fromPressureIncluded="{ item }">
                {{ $t('burnData.range', { from: item.fromPressureIncluded, to: item.toPressureExcluded, unit: units.pressureUnit }) }}
            </template>
            <template v-slot:item.action="{ item }">
                <v-icon
                    size="small"
                    class="mr-2"
                    color="green"
                    @click="editItem(item)">
                    mdi-pencil
                </v-icon>
                <v-icon
                    size="small"
                    color="red"
                    @click="deleteItem(item)">
                    mdi-delete
                </v-icon>
            </template>
        </v-data-table>
        </v-col>
</template>

<script>
import BurnDataEditor from './BurnDataEditor.vue'
import { validateComplexBurnRateData } from '../../modules/customPropellant.mjs'
export default {
    name: 'ComplexBurnRateDatas',
    components: { BurnDataEditor },
    props: {
        units: Object
    },
    data() {
        return {
            burnRateDatas: [],
            showError: false
        }
    },
    computed: {
        headers() {
            return [
                { title: this.$t('burnData.pressure'), value: 'fromPressureIncluded' },
                { title: this.$t('burnData.coefficient'), value: 'burnRateCoefficient' },
                { title: this.$t('burnData.exponent'), value: 'pressureExponent' },
                { title: this.$t('common.actions'), value: 'action', sortable: false }
            ]
        }
    },
    methods: {
        openEditor() {
            this.$refs.dataEditor.add()
        },
        addBurnRateData(burnData) {
            this.burnRateDatas.push(burnData)
        },
        getBurnRateDataSet() {
            return this.burnRateDatas
        },
        editItem(item) {
            this.$refs.dataEditor.edit(item)
        },
        loadBurnRateDataSet(datas) {
            this.burnRateDatas = datas
        },
        deleteItem(item) {
            const index = this.burnRateDatas.indexOf(item)
            this.burnRateDatas.splice(index, 1)
        },
        validate() {
            this.showError = !validateComplexBurnRateData(this.burnRateDatas)
            return this.showError
        }
    }
}
</script>

<style scoped>

</style>
