<template>
    <v-dialog v-model="opened" max-width="800">
        <v-card>
            <v-card-title class="dialog-title">{{ $t('rocket.motorList.title') }}</v-card-title>
            <v-card-text>
                <v-alert v-if="errorMessage" type="error" closable class="mb-3" @click:close="errorMessage = null">{{ errorMessage }}</v-alert>
                <v-data-table id="rocketMotorList" :headers="headers" :items="motors" :loading="loadingMotors" :items-per-page="10" density="compact"
                              :no-data-text="$t('rocket.motorList.empty')" hover class="motor-list" @click:row="(event, { item }) => select(item)">
                    <template #item.name="{ item }">{{ shortLabel(item.name) }}</template>
                    <template #item.description="{ item }">{{ shortLabel(item.description, 120) }}</template>
                    <template #item.actions="{ item }">
                        <v-btn icon="mdi-play" size="small" variant="text" color="green" :aria-label="$t('rocket.motorList.select')" @click.stop="select(item)" />
                    </template>
                </v-data-table>
            </v-card-text>
            <v-card-actions>
                <v-spacer />
                <v-btn @click="opened = false">{{ $t('common.close') }}</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>
import { mapActions, mapState } from 'pinia'
import { useMotorsStore } from '@/stores/motors.js'
import { shortLabel } from '@/modules/utils.mjs'

// Motors saved by the user (/motors), to choose the motor of the rocket
export default {
    name: 'RocketMotorSelect',
    emits: ['select'],
    data() {
        return {
            opened: false,
            errorMessage: null
        }
    },
    computed: {
        ...mapState(useMotorsStore, ['motors', 'loadingMotors']),
        headers() {
            return [
                { title: this.$t('common.name'), key: 'name' },
                { title: this.$t('common.description'), key: 'description', sortable: false },
                { title: this.$t('common.actions'), key: 'actions', sortable: false, align: 'end' }
            ]
        }
    },
    methods: {
        ...mapActions(useMotorsStore, ['loadMotors']),
        shortLabel,
        show() {
            this.opened = true
            this.errorMessage = null
            this.loadMotors(message => {
                this.errorMessage = message
            })
        },
        select(motor) {
            this.$emit('select', motor)
            this.opened = false
        }
    }
}
</script>

<style scoped>
.motor-list :deep(tbody tr) {
    cursor: pointer;
}
</style>
