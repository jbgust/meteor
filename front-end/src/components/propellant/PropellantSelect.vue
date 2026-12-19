<template>
    <v-dialog v-model="sheet" transition="dialog-bottom-transition" max-width="800">
        <v-card>
            <v-card-title class="dialog-title">
                {{ $t('propellants.title') }}
            </v-card-title>
            <v-card-text>
                <v-row class="justify-center align-center">
                    <v-col>
                        <v-col>
                            <v-alert v-model="showError" type="error" closable variant="outlined">
                                {{ errorMessage }}
                            </v-alert>
                            <v-data-table
                                :headers="headers"
                                :items="customPropellants"
                                :items-per-page="10"
                                :loading="loadingPropellant"
                                class="elevation-1"
                            >
                                <template #item.name="{ item }">
                                    {{ shortLabel(item.name) }}
                                </template>
                                <template #item.description="{ item }">
                                    {{ shortLabel(item.description, 150) }}
                                </template>
                                <template #top>
                                    <v-toolbar
                                        flat
                                    >
                                        <v-btn id="btnAddPropellant" @click="addPropellant">
                                            <v-icon start>
                                                mdi-plus
                                            </v-icon>
                                            {{ $t('propellants.newPropellant') }}
                                        </v-btn>
                                    </v-toolbar>
                                </template>
                                <template #item.actions="{ item }">
                                    <v-tooltip location="bottom">
                                        <template #activator="{ props }">
                                            <v-btn icon="mdi-pencil" v-bind="props" variant="text" color="green" @click="editPropellant(item)" />
                                        </template>
                                        <span>{{ $t('common.edit') }}</span>
                                    </v-tooltip>
                                    <v-tooltip location="bottom">
                                        <template #activator="{ props }">
                                            <v-btn icon="mdi-delete" color="red" v-bind="props" variant="text" @click="confirmDelete(item)" />
                                        </template>
                                        <span>{{ $t('common.delete') }}</span>
                                    </v-tooltip>
                                </template>
                            </v-data-table>
                        </v-col>
                    </v-col>
                </v-row>
            </v-card-text>
            <v-divider />
            <v-card-actions>
                <v-spacer />
                <v-btn
                    @click="sheet = false"
                >
                    {{ $t('common.close') }}
                </v-btn>
            </v-card-actions>
        </v-card>
        <v-dialog
            v-model="confirmDialog"
            persistent
            max-width="400"
        >
            <v-card>
                <v-card-title class="pt-5 px-6">
                    {{ $t('common.deleteTitle', { name: propellantToDelete ? propellantToDelete.name : '' }) }}
                </v-card-title>
                <v-card-text>{{ $t('propellants.deleteText') }}</v-card-text>
                <v-card-actions>
                    <v-spacer />
                    <v-btn
                        variant="outlined"
                        @click="cancelDelete"
                    >{{ $t('common.no') }}
                    </v-btn>
                    <v-btn
                        color="red-darken-1"
                        variant="outlined"
                        @click="deleteItem"
                    >{{ $t('common.yes') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
        <propellant-editor ref="propellantEditor" :units="units" @propellant-commit="commitPropellant" />
    </v-dialog>
</template>

<script>

import { mapActions, mapState } from 'pinia'
import { useCustomPropellantsStore } from '@/stores/customPropellants.js'
import PropellantEditor from '@/components/propellant/PropellantEditor.vue'
import { shortLabel } from '@/modules/utils.mjs'

export default {
    name: 'PropellantSelect',
    components: { PropellantEditor },
    props: {
        units: { type: Object, required: true }
    },
    emits: ['propellantDeleted'],
    data() {
        return {
            confirmDialog: false,
            propellantToDelete: null,
            errorMessage: null,
            showError: false,
            sheet: false,
            on: null,
            shortLabel: shortLabel
        }
    },
    computed: {
        headers() {
            return [
                { title: this.$t('common.name'), value: 'name' },
                { title: this.$t('common.description'), value: 'description' },
                { title: this.$t('common.actions'), value: 'actions', sortable: false, align: 'center' }
            ]
        },
        ...mapState(useCustomPropellantsStore, ['customPropellants', 'loadingPropellant'])
    },
    watch: {
        sheet(newValue, oldValue) {
            if (newValue && !oldValue) {
                this.loadCustomPropellants(this.displayError)
            }
        }
    },
    methods: {
        ...mapActions(useCustomPropellantsStore, ['loadCustomPropellants', 'deletePropellant']),
        show() {
            this.sheet = true
            this.errorMessage = null
            this.showError = false
        },
        commitPropellant() {
            this.loadCustomPropellants()
        },
        confirmDelete(item) {
            this.propellantToDelete = null
            this.propellantToDelete = item
            this.confirmDialog = true
        },
        displayError(message) {
            this.errorMessage = message
            this.showError = true
        },
        deleteItem() {
            this.deletePropellant({
                propellant: this.propellantToDelete,
                showError: this.displayError,
                successCallback: () => this.$emit('propellantDeleted', this.propellantToDelete.id) })
            this.confirmDialog = false
        },
        cancelDelete() {
            this.confirmDialog = false
        },
        editPropellant(propellant) {
            let customPropellant = JSON.parse(propellant.json)
            customPropellant.id = propellant.id
            customPropellant.unit = propellant.unit
            customPropellant.name = propellant.name
            customPropellant.description = propellant.description
            this.$refs.propellantEditor.show(customPropellant)
        },
        addPropellant() {
            this.$refs.propellantEditor.show()
        }
    }
}
</script>

<style scoped>

</style>
