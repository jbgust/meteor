<template>
    <v-dialog v-model="opened" max-width="1000">
        <v-card>
            <v-card-title class="dialog-title">{{ $t('rocket.thrustCurve.title') }}</v-card-title>
            <v-card-text>
                <v-form @submit.prevent="search">
                    <v-row dense>
                        <v-col cols="12" sm="6" md="3">
                            <v-text-field id="tcName" v-model="filters.name" :label="$t('rocket.thrustCurve.name')" :hint="$t('rocket.thrustCurve.nameHint')"
                                          density="compact" variant="outlined" clearable/>
                        </v-col>
                        <v-col cols="6" sm="3" md="2">
                            <v-select id="tcClass" v-model="filters.impulseClass" :items="metadata.impulseClasses" :label="$t('rocket.thrustCurve.impulseClass')"
                                      density="compact" variant="outlined" clearable hide-details/>
                        </v-col>
                        <v-col cols="6" sm="3" md="2">
                            <v-select id="tcDiameter" v-model="filters.diameter" :items="metadata.diameters" :label="$t('rocket.fields.diameter')" suffix="mm"
                                      density="compact" variant="outlined" clearable hide-details/>
                        </v-col>
                        <v-col cols="12" sm="6" md="3">
                            <v-autocomplete id="tcManufacturer" v-model="filters.manufacturer" :items="metadata.manufacturers" :label="$t('rocket.thrustCurve.manufacturer')"
                                            density="compact" variant="outlined" clearable hide-details/>
                        </v-col>
                        <v-col cols="12" sm="6" md="2">
                            <v-btn id="tcSearch" type="submit" color="primary" variant="flat" block prepend-icon="mdi-magnify" :loading="searching">
                                {{ $t('rocket.thrustCurve.search') }}
                            </v-btn>
                        </v-col>
                    </v-row>
                    <v-checkbox id="tcAvailableOnly" v-model="filters.availableOnly" :label="$t('rocket.thrustCurve.availableOnly')" density="compact" hide-details/>
                </v-form>

                <v-alert v-if="errorMessage" type="error" density="compact" closable class="my-2" @click:close="errorMessage = null">{{ errorMessage }}</v-alert>
                <v-alert v-if="total > motors.length" type="info" density="compact" class="my-2">
                    {{ $t('rocket.thrustCurve.truncated', { value: motors.length, max: total }) }}
                </v-alert>

                <v-data-table id="tcMotorList" :headers="headers" :items="motors" :loading="searching || !!downloading" :items-per-page="10" density="compact"
                              :no-data-text="searched ? $t('rocket.thrustCurve.empty') : $t('rocket.thrustCurve.start')" hover
                              @click:row="(event, { item }) => select(item)" class="motor-list">
                    <template v-slot:item.size="{ item }">{{ item.diameter }} x {{ item.length }}</template>
                    <template v-slot:item.totImpulseNs="{ item }">{{ round(item.totImpulseNs, 1) }}</template>
                    <template v-slot:item.avgThrustN="{ item }">{{ round(item.avgThrustN, 1) }}</template>
                    <template v-slot:item.burnTimeS="{ item }">{{ round(item.burnTimeS, 2) }}</template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon="mdi-play" size="small" variant="text" color="green" :loading="downloading === item.motorId"
                               :aria-label="$t('rocket.motorList.select')" @click.stop="select(item)"/>
                    </template>
                </v-data-table>
                <p class="text-caption text-medium-emphasis mt-2" id="tcAttribution">
                    {{ $t('rocket.thrustCurve.attribution') }}
                    <a :href="THRUSTCURVE_URL" target="_blank" rel="noopener noreferrer">thrustcurve.org</a>
                </p>
            </v-card-text>
            <v-card-actions>
                <v-spacer/>
                <v-btn @click="opened = false">{{ $t('common.close') }}</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>
import { downloadMotor, fetchMetadata, searchMotors, THRUSTCURVE_URL } from '@/modules/thrustCurveOrg.mjs'
import { round } from '@/modules/rocketDesign.mjs'

// Commercial motors of thrustcurve.org (the motors of OpenRocket), to choose the motor of the rocket
export default {
    name: 'ThrustCurveMotorSelect',
    emits: ['select'],
    data() {
        return {
            opened: false,
            metadata: { manufacturers: [], diameters: [], impulseClasses: [] },
            filters: { name: '', impulseClass: null, diameter: null, manufacturer: null, availableOnly: true },
            motors: [],
            total: 0,
            searched: false,
            searching: false,
            downloading: null,
            errorMessage: null,
            THRUSTCURVE_URL
        }
    },
    computed: {
        headers() {
            return [
                { title: this.$t('common.name'), key: 'designation' },
                { title: this.$t('rocket.thrustCurve.manufacturer'), key: 'manufacturerAbbrev' },
                { title: this.$t('rocket.thrustCurve.impulseClass'), key: 'impulseClass' },
                { title: `${this.$t('rocket.thrustCurve.size')} (mm)`, key: 'size', sortable: false },
                { title: `${this.$t('rocket.motor.totalImpulse')} (N.s)`, key: 'totImpulseNs', align: 'end' },
                { title: `${this.$t('rocket.motor.averageThrust')} (N)`, key: 'avgThrustN', align: 'end' },
                { title: `${this.$t('rocket.motor.burnTime')} (s)`, key: 'burnTimeS', align: 'end' },
                { title: '', key: 'actions', sortable: false, align: 'end' }
            ]
        }
    },
    methods: {
        round,
        show() {
            this.opened = true
            this.errorMessage = null
            if (!this.metadata.impulseClasses.length) {
                this.loadMetadata()
            }
        },
        async loadMetadata() {
            try {
                this.metadata = await fetchMetadata()
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('rocket.thrustCurve.unavailable')
            }
        },
        async search() {
            this.searching = true
            this.errorMessage = null
            try {
                const { motors, total } = await searchMotors(this.filters)
                this.motors = motors
                this.total = total
                this.searched = true
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('rocket.thrustCurve.unavailable')
            } finally {
                this.searching = false
            }
        },
        async select(searchResult) {
            if (this.downloading) return
            this.downloading = searchResult.motorId
            this.errorMessage = null
            try {
                this.$emit('select', await downloadMotor(searchResult))
                this.opened = false
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('rocket.thrustCurve.downloadFailed', { name: searchResult.designation })
            } finally {
                this.downloading = null
            }
        }
    }
}
</script>

<style scoped>
.motor-list :deep(tbody tr) {
    cursor: pointer;
}
.motor-list :deep(td) {
    white-space: nowrap;
}
</style>
