<template>
    <v-dialog v-model="opened" max-width="800">
        <v-card>
            <v-card-title class="dialog-title">{{ $t('rocket.list.title') }}</v-card-title>
            <v-card-text>
                <v-alert v-if="errorMessage" type="error" closable class="mb-3" @click:close="errorMessage = null">{{ errorMessage }}</v-alert>
                <v-data-table id="rocketList" :headers="headers" :items="rockets" :loading="loading" :items-per-page="10" density="compact"
                              :no-data-text="$t('rocket.list.empty')" hover @click:row="(event, { item }) => open(item)" class="rocket-list">
                    <template v-slot:item.description="{ item }">{{ shortLabel(item.description, 120) }}</template>
                    <template v-slot:item.motor="{ item }">{{ item.rocket.motor?.name || '-' }}</template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon="mdi-play" size="small" variant="text" color="green" :aria-label="$t('rocket.list.open')" @click.stop="open(item)"/>
                        <v-btn icon="mdi-delete-outline" size="small" variant="text" color="error" :aria-label="$t('common.delete')" @click.stop="rocketToDelete = item"/>
                    </template>
                </v-data-table>
            </v-card-text>
            <v-card-actions>
                <v-spacer/>
                <v-btn @click="opened = false">{{ $t('common.close') }}</v-btn>
            </v-card-actions>
        </v-card>

        <v-dialog :model-value="!!rocketToDelete" persistent max-width="400">
            <v-card>
                <v-card-title class="pt-5 px-6">{{ $t('common.deleteTitle', { name: rocketToDelete?.name }) }}</v-card-title>
                <v-card-text>{{ $t('common.areYouSure') }}</v-card-text>
                <v-card-actions>
                    <v-spacer/>
                    <v-btn variant="outlined" @click="rocketToDelete = null">{{ $t('common.no') }}</v-btn>
                    <v-btn id="btnConfirmDeleteRocket" color="error" variant="outlined" @click="deleteRocket">{{ $t('common.yes') }}</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-dialog>
</template>

<script>
import { rocketRepository } from '@/modules/localRepository.mjs'
import { shortLabel } from '@/modules/utils.mjs'

// Rockets saved by the user in the browser
export default {
    name: 'RocketSelect',
    emits: ['open', 'deleted'],
    data() {
        return {
            opened: false,
            loading: false,
            rockets: [],
            rocketToDelete: null,
            errorMessage: null
        }
    },
    computed: {
        headers() {
            return [
                { title: this.$t('common.name'), key: 'name' },
                { title: this.$t('common.description'), key: 'description', sortable: false },
                { title: this.$t('rocket.sections.motor'), key: 'motor', sortable: false },
                { title: this.$t('common.actions'), key: 'actions', sortable: false, align: 'end' }
            ]
        }
    },
    methods: {
        shortLabel,
        show() {
            this.opened = true
            this.load()
        },
        async load() {
            this.loading = true
            this.errorMessage = null
            try {
                this.rockets = rocketRepository.list()
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('rocket.list.loadFailed')
            } finally {
                this.loading = false
            }
        },
        open(rocket) {
            this.$emit('open', rocket)
            this.opened = false
        },
        async deleteRocket() {
            const rocket = this.rocketToDelete
            this.rocketToDelete = null
            try {
                rocketRepository.remove(rocket.id)
                this.$emit('deleted', rocket)
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('rocket.list.deleteFailed')
            }
            this.load()
        }
    }
}
</script>

<style scoped>
.rocket-list :deep(tbody tr) {
    cursor: pointer;
}
</style>
