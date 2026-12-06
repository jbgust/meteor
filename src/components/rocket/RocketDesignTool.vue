<template>
    <v-layout full-height class="design-tool">
        <v-container fluid>
            <v-alert v-if="!motor" id="noMotorAlert" type="info" variant="tonal" class="mb-4">
                {{ $t('rocket.noMotor') }}
                <template v-slot:append>
                    <v-btn id="btnGoToMotorDesign" :to="'/motorDesign'" color="primary" variant="flat" size="small">
                        {{ $t('rocket.goToMotorDesign') }}
                    </v-btn>
                </template>
            </v-alert>

            <v-row class="align-start" v-else>
                <v-col xl="3" lg="4" md="5" cols="12">
                    <v-card>
                        <v-card-title class="text-subtitle-1">
                            <v-icon start color="primary">mdi-rocket-outline</v-icon>
                            {{ $t('rocket.title') }}
                        </v-card-title>
                        <v-card-subtitle id="rocketMotorInfo">
                            {{ $t('rocket.motorFrom', { name: motor.description || '-' }) }}
                        </v-card-subtitle>
                        <v-form ref="rocketForm" @submit.prevent="compute">
                            <v-expansion-panels v-model="openedPanels" multiple variant="accordion" class="mt-2">
                                <v-expansion-panel v-for="section in sections" :key="section.key" :value="section.key">
                                    <v-expansion-panel-title>{{ $t(`rocket.sections.${section.key}`) }}</v-expansion-panel-title>
                                    <v-expansion-panel-text>
                                        <v-select v-if="section.key === 'noseCone'" id="noseConeShape" v-model="form.noseCone.shape"
                                                  :items="shapes" :label="$t('rocket.fields.shape')" density="compact" variant="outlined"/>
                                        <v-text-field v-for="field in section.fields" :key="field.key"
                                                      :id="`${section.key}-${field.key}`"
                                                      v-model="form[section.key][field.key]"
                                                      :label="$t(`rocket.fields.${field.key}`)" :suffix="field.unit"
                                                      :rules="field.rules" :hint="field.hint ? $t(`rocket.hints.${field.hint}`) : undefined"
                                                      density="compact" variant="outlined"/>
                                        <template v-if="section.key === 'motor'">
                                            <p class="text-caption">
                                                {{ $t('rocket.propellantMass') }} : <b id="propellantMass">{{ motor.propellantMassInGram }} g</b>
                                            </p>
                                        </template>
                                    </v-expansion-panel-text>
                                </v-expansion-panel>
                                <v-expansion-panel value="masses">
                                    <v-expansion-panel-title>{{ $t('rocket.sections.masses') }}</v-expansion-panel-title>
                                    <v-expansion-panel-text>
                                        <v-row v-for="(mass, index) in form.masses" :key="index" dense class="align-center">
                                            <v-col cols="4">
                                                <v-text-field :id="`mass-name-${index}`" v-model="mass.name" :label="$t('rocket.fields.name')" density="compact" variant="outlined" hide-details/>
                                            </v-col>
                                            <v-col cols="3">
                                                <v-text-field :id="`mass-mass-${index}`" v-model="mass.massInGram" :label="$t('rocket.fields.massInGram')" suffix="g"
                                                              :rules="positiveRules" density="compact" variant="outlined" hide-details="auto"/>
                                            </v-col>
                                            <v-col cols="4">
                                                <v-text-field :id="`mass-position-${index}`" v-model="mass.position" :label="$t('rocket.fields.position')" suffix="mm"
                                                              :rules="positiveRules" density="compact" variant="outlined" hide-details="auto"/>
                                            </v-col>
                                            <v-col cols="1">
                                                <v-btn icon="mdi-delete-outline" size="small" variant="text" @click="form.masses.splice(index, 1)" :aria-label="$t('rocket.removeMass')"/>
                                            </v-col>
                                        </v-row>
                                        <p class="text-caption">{{ $t('rocket.hints.position') }}</p>
                                        <v-btn id="btnAddMass" prepend-icon="mdi-plus" size="small" variant="text" color="primary"
                                               @click="form.masses.push({ name: '', massInGram: 0, position: 0 })">
                                            {{ $t('rocket.addMass') }}
                                        </v-btn>
                                    </v-expansion-panel-text>
                                </v-expansion-panel>
                            </v-expansion-panels>
                            <v-card-actions>
                                <v-btn id="btnResetRocket" variant="text" @click="reset">{{ $t('rocket.reset') }}</v-btn>
                                <v-spacer/>
                                <v-btn id="btnComputeRocket" type="submit" color="primary" variant="flat" :loading="loading">
                                    {{ $t('rocket.compute') }}
                                </v-btn>
                            </v-card-actions>
                        </v-form>
                    </v-card>
                </v-col>

                <v-col xl="9" lg="8" md="7" cols="12">
                    <v-alert v-if="errorMessage" id="rocketError" type="error" variant="tonal" closable class="mb-4" @click:close="errorMessage = null">
                        {{ errorMessage }}
                        <div v-if="errorDetail">{{ errorDetail }}</div>
                    </v-alert>

                    <v-card class="mb-4">
                        <v-card-title class="text-subtitle-1">{{ $t('rocket.profile') }}</v-card-title>
                        <v-card-text>
                            <svg v-if="profile" id="rocketProfile" class="rocket-profile" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet">
                                <path :d="svgPath(profile.nose)" class="rocket-part"/>
                                <rect v-bind="profile.body" class="rocket-part"/>
                                <rect v-if="profile.motor" v-bind="profile.motor" class="rocket-motor"/>
                                <path v-for="(fin, index) in profile.fins" :key="index" :d="svgPath(fin)" class="rocket-part"/>
                                <line :x1="-margin" y1="0" :x2="profile.totalLength + margin" y2="0" class="rocket-axis"/>
                                <g v-if="result" id="cgMarker">
                                    <circle :cx="result.stability.liftoffCg" cy="0" :r="markerSize" class="marker-cg"/>
                                    <text :x="result.stability.liftoffCg" :y="-profile.maxHalfHeight - markerSize" class="marker-label" :font-size="markerSize * 2">CG</text>
                                </g>
                                <g v-if="result" id="cpMarker">
                                    <circle :cx="result.stability.cp" cy="0" :r="markerSize" class="marker-cp"/>
                                    <text :x="result.stability.cp" :y="profile.maxHalfHeight + markerSize * 3" class="marker-label" :font-size="markerSize * 2">CP</text>
                                </g>
                            </svg>
                        </v-card-text>
                    </v-card>

                    <template v-if="result">
                        <div id="rocketWarnings" v-if="result.warnings.length">
                            <v-alert v-for="warning in result.warnings" :key="warning" :type="warningType(warning)" variant="tonal" density="compact" class="mb-2">
                                {{ $t(`rocket.warnings.${warning}`) }}
                            </v-alert>
                        </div>

                        <v-row>
                            <v-col md="6" cols="12">
                                <v-card id="stabilityResult" class="h-100">
                                    <v-card-title class="text-subtitle-1">{{ $t('rocket.stability') }}</v-card-title>
                                    <v-table density="compact">
                                        <tbody>
                                            <tr v-for="row in stabilityRows" :key="row.key">
                                                <td>{{ $t(`rocket.results.${row.key}`) }}</td>
                                                <td :id="`result-${row.key}`" class="text-right font-weight-medium">{{ row.value }}</td>
                                            </tr>
                                        </tbody>
                                    </v-table>
                                </v-card>
                            </v-col>
                            <v-col md="6" cols="12">
                                <v-card id="flightResult" class="h-100">
                                    <v-card-title class="text-subtitle-1">{{ $t('rocket.flight') }}</v-card-title>
                                    <v-table density="compact" v-if="result.flight">
                                        <tbody>
                                            <tr v-for="row in flightRows" :key="row.key">
                                                <td>{{ $t(`rocket.results.${row.key}`) }}</td>
                                                <td :id="`result-${row.key}`" class="text-right font-weight-medium">{{ row.value }}</td>
                                            </tr>
                                        </tbody>
                                    </v-table>
                                    <v-card-text v-else>{{ $t('rocket.warnings.NO_LIFTOFF') }}</v-card-text>
                                </v-card>
                            </v-col>
                        </v-row>

                        <v-card class="mt-4" v-if="result.flight">
                            <v-card-title class="text-subtitle-1">{{ $t('rocket.trajectory') }}</v-card-title>
                            <rocket-flight-chart :trajectory="result.flight.trajectory"/>
                        </v-card>
                        <p class="text-caption mt-2">{{ $t('rocket.disclaimer') }}</p>
                    </template>
                </v-col>
            </v-row>
        </v-container>
    </v-layout>
</template>

<script>
import Axios from 'axios'
import { mapGetters } from 'vuex'
import RocketFlightChart from '@/components/rocket/RocketFlightChart.vue'
import { greaterOrEqualsThanRule, greaterThanRule, integerGreaterThanRule, rangeRule } from '@/modules/formValidationRules.mjs'
import {
    buildRocketRequest,
    defaultRocket,
    motorFromComputation,
    NOSE_CONE_SHAPES,
    pointsToSvgPath,
    rocketProfile,
    round
} from '@/modules/rocketDesign.mjs'

// the form is kept between two visits of the page, as long as the motor doesn't change
const STORAGE_KEY = 'meteor-rocket-design'

const WARNING_ERRORS = ['UNSTABLE', 'NO_LIFTOFF', 'DEPLOYMENT_AFTER_LANDING']

export default {
    name: 'RocketDesignTool',
    components: { RocketFlightChart },
    data() {
        const positive = greaterThanRule(0)
        const positiveOrZero = greaterOrEqualsThanRule(0)
        const optional = [value => value === null || value === '' || (!isNaN(value) && Number(value) >= 0) || this.$t('validation.greaterOrEqual', { min: 0 })]
        return {
            form: null,
            result: null,
            loading: false,
            errorMessage: null,
            errorDetail: null,
            openedPanels: ['noseCone', 'bodyTube', 'fins'],
            positiveRules: positiveOrZero,
            margin: 10,
            sections: [
                { key: 'noseCone', fields: [
                    { key: 'length', unit: 'mm', rules: positive },
                    { key: 'massInGram', unit: 'g', rules: positiveOrZero }] },
                { key: 'bodyTube', fields: [
                    { key: 'length', unit: 'mm', rules: positive },
                    { key: 'diameter', unit: 'mm', rules: positive },
                    { key: 'massInGram', unit: 'g', rules: positiveOrZero }] },
                { key: 'fins', fields: [
                    { key: 'count', unit: '', rules: [...integerGreaterThanRule(2), ...rangeRule(3, 8)] },
                    { key: 'rootChord', unit: 'mm', rules: positive },
                    { key: 'tipChord', unit: 'mm', rules: positiveOrZero },
                    { key: 'span', unit: 'mm', rules: positive },
                    { key: 'sweepLength', unit: 'mm', rules: positiveOrZero, hint: 'sweepLength' },
                    { key: 'distanceFromAftEnd', unit: 'mm', rules: positiveOrZero },
                    { key: 'massInGram', unit: 'g', rules: positiveOrZero, hint: 'finsMass' }] },
                { key: 'motor', fields: [
                    { key: 'length', unit: 'mm', rules: positive },
                    { key: 'diameter', unit: 'mm', rules: positive },
                    { key: 'dryMassInGram', unit: 'g', rules: positiveOrZero, hint: 'dryMass' }] },
                { key: 'flight', fields: [
                    { key: 'railLengthInMeter', unit: 'm', rules: positiveOrZero },
                    { key: 'launchAltitudeInMeter', unit: 'm', rules: rangeRule(0, 5000) },
                    { key: 'dragCoefficient', unit: '', rules: rangeRule(0.1, 2), hint: 'dragCoefficient' },
                    { key: 'parachuteDiameter', unit: 'mm', rules: optional, hint: 'parachuteDiameter' },
                    { key: 'parachuteDragCoefficient', unit: '', rules: rangeRule(0.1, 3) },
                    { key: 'ejectionDelayInSecond', unit: 's', rules: optional, hint: 'ejectionDelay' }] }
            ]
        }
    },
    created() {
        if (this.motor) {
            this.form = this.restoreForm() || defaultRocket(this.motor)
        }
    },
    computed: {
        ...mapGetters('computation', ['currentComputation', 'previousMotors']),
        motor() {
            return motorFromComputation(this.currentComputation, this.previousMotors[0])
        },
        shapes() {
            return NOSE_CONE_SHAPES.map(shape => ({ value: shape, title: this.$t(`rocket.shapes.${shape}`) }))
        },
        profile() {
            return this.form ? rocketProfile(this.form) : null
        },
        markerSize() {
            return this.profile ? Math.max(this.profile.totalLength / 120, 2) : 2
        },
        viewBox() {
            const p = this.profile
            const halfHeight = p.maxHalfHeight + this.markerSize * 4
            return `${-this.margin} ${-halfHeight} ${p.totalLength + 2 * this.margin} ${2 * halfHeight}`
        },
        stabilityRows() {
            const s = this.result.stability
            return [
                { key: 'stabilityMargin', value: `${round(s.stabilityMargin)} cal` },
                { key: 'burnoutStabilityMargin', value: `${round(s.burnoutStabilityMargin)} cal` },
                { key: 'status', value: this.$t(`rocket.status.${s.status}`) },
                { key: 'cp', value: `${round(s.cp, 1)} mm` },
                { key: 'liftoffCg', value: `${round(s.liftoffCg, 1)} mm` },
                { key: 'burnoutCg', value: `${round(s.burnoutCg, 1)} mm` },
                { key: 'totalLength', value: `${round(s.totalLength, 0)} mm` },
                { key: 'liftoffMass', value: `${round(s.liftoffMassInGram, 0)} g` },
                { key: 'burnoutMass', value: `${round(s.burnoutMassInGram, 0)} g` }
            ]
        },
        flightRows() {
            const f = this.result.flight
            const rows = [
                { key: 'apogee', value: `${round(f.apogee, 0)} m` },
                { key: 'timeToApogee', value: `${round(f.timeToApogee, 1)} s` },
                { key: 'maxVelocity', value: `${round(f.maxVelocity, 1)} m/s (Mach ${round(f.maxMach)})` },
                { key: 'maxAcceleration', value: `${round(f.maxAcceleration, 0)} m/s² (${round(f.maxAcceleration / 9.80665, 1)} G)` },
                { key: 'railExitVelocity', value: `${round(f.railExitVelocity, 1)} m/s` },
                { key: 'burnoutAltitude', value: `${round(f.burnoutAltitude, 0)} m` },
                { key: 'optimalEjectionDelay', value: `${round(f.optimalEjectionDelay, 1)} s` },
                { key: 'deploymentAltitude', value: f.deploymentAltitude == null ? '-' : `${round(f.deploymentAltitude, 0)} m` },
                { key: 'groundHitVelocity', value: `${round(f.groundHitVelocity, 1)} m/s` },
                { key: 'flightTime', value: `${round(f.flightTime, 0)} s` }
            ]
            return rows
        }
    },
    methods: {
        svgPath(points) {
            return pointsToSvgPath(points)
        },
        warningType(warning) {
            return WARNING_ERRORS.includes(warning) ? 'error' : 'warning'
        },
        reset() {
            this.form = defaultRocket(this.motor)
            this.result = null
            localStorage.removeItem(STORAGE_KEY)
        },
        restoreForm() {
            try {
                const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
                return saved && saved.motorDescription === this.motor.description ? saved.form : null
            } catch {
                return null
            }
        },
        async compute() {
            const { valid } = await this.$refs.rocketForm.validate()
            if (!valid) return
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ motorDescription: this.motor.description, form: this.form }))
            this.loading = true
            this.errorMessage = null
            try {
                const response = await Axios.post('/rocket/compute', buildRocketRequest(this.form, this.motor))
                this.result = response.data
            } catch (error) {
                console.error(error)
                if (!(error.response && error.response.status === 401)) {
                    this.errorMessage = error.response?.data?.message || this.$t('run.unknownError')
                    this.errorDetail = error.response?.data?.detail
                }
            } finally {
                this.loading = false
            }
        }
    }
}
</script>

<style scoped>
.rocket-profile {
    width: 100%;
    max-height: 260px;
}
.rocket-part {
    fill: rgb(var(--v-theme-primary), 0.15);
    stroke: rgb(var(--v-theme-primary));
    stroke-width: 1.5;
    vector-effect: non-scaling-stroke;
}
.rocket-motor {
    fill: rgba(255, 140, 0, 0.3);
    stroke: darkorange;
    stroke-dasharray: 4 2;
    vector-effect: non-scaling-stroke;
}
.rocket-axis {
    stroke: grey;
    stroke-dasharray: 6 4;
    vector-effect: non-scaling-stroke;
}
.marker-cg {
    fill: #1565c0;
}
.marker-cp {
    fill: #c62828;
}
.marker-label {
    text-anchor: middle;
    font-weight: 600;
}
</style>
