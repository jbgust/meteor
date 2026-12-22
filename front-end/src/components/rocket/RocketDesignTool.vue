<template>
    <v-layout full-height class="design-tool rocket-tool">
        <v-container fluid>
            <!-- No rocket yet: create one, open a saved rocket or design a motor first -->
            <v-card v-if="!form" id="rocketEmptyState" class="empty-state mx-auto">
                <v-icon size="56" color="primary">mdi-rocket-outline</v-icon>
                <h2 class="result-title mt-3">{{ $t('rocket.emptyTitle') }}</h2>
                <p id="noMotorAlert" class="text-medium-emphasis mt-2">{{ $t('rocket.emptyText') }}</p>
                <div class="empty-choices mt-6">
                    <div class="empty-choice">
                        <div class="empty-choice__title"><v-icon size="20" color="primary">mdi-rocket-outline</v-icon>{{ $t('rocket.emptyRocket') }}</div>
                        <div class="d-flex flex-wrap justify-center ga-2">
                            <v-btn id="btnCreateRocketEmpty" color="primary" variant="flat" prepend-icon="mdi-file-plus-outline" @click="newRocket">
                                {{ $t('rocket.createRocket') }}
                            </v-btn>
                            <v-btn id="btnOpenRocketEmpty" color="primary" variant="tonal" prepend-icon="mdi-folder-open-outline" @click="$refs.rocketSelect.show()">
                                {{ $t('rocket.openRocket') }}
                            </v-btn>
                        </div>
                    </div>
                    <div class="empty-choice">
                        <div class="empty-choice__title"><v-icon size="20" color="accent">mdi-fire</v-icon>{{ $t('rocket.emptyMotor') }}</div>
                        <div class="d-flex flex-wrap justify-center ga-2">
                            <rocket-motor-menu id-suffix="Empty" variant="tonal" :label="$t('rocket.motorMenu.choose')" :loading="motorLoading"
                                               @saved="$refs.motorSelect.show()" @catalog="$refs.thrustCurveSelect.show()" @eng="chooseEngFile" />
                            <v-btn id="btnGoToMotorDesign" :to="'/motorDesign'" color="accent" variant="text" prepend-icon="mdi-rocket-launch">
                                {{ $t('rocket.goToMotorDesign') }}
                            </v-btn>
                        </div>
                    </div>
                </div>
            </v-card>

            <template v-else>
                <!-- Toolbar, rocket profile and key results -->
                <v-card class="mb-4 overview-card">
                    <v-progress-linear :active="loading" indeterminate color="primary" absolute location="top" />
                    <div class="form-toolbar">
                        <div v-if="!demo" class="form-toolbar__group">
                            <v-tooltip location="bottom" :text="$t('rocket.newRocket')">
                                <template #activator="{ props }">
                                    <v-btn id="btnNewRocket" v-bind="props" icon="mdi-file-plus-outline" size="small" density="comfortable" variant="text" color="primary" @click="newRocket" />
                                </template>
                            </v-tooltip>
                            <v-tooltip location="bottom" :text="$t('rocket.openRocket')">
                                <template #activator="{ props }">
                                    <v-btn id="btnOpenRocket" v-bind="props" icon="mdi-folder-open-outline" size="small" density="comfortable" variant="text" color="primary" @click="$refs.rocketSelect.show()" />
                                </template>
                            </v-tooltip>
                            <v-tooltip location="bottom" :text="$t('common.save')">
                                <template #activator="{ props }">
                                    <v-btn id="btnSaveRocket" v-bind="props" icon="mdi-content-save-outline" size="small" density="comfortable" variant="text" color="primary" :loading="saving" @click="save" />
                                </template>
                            </v-tooltip>
                            <v-tooltip location="bottom" :text="$t('rocket.saveAs')">
                                <template #activator="{ props }">
                                    <v-btn id="btnSaveRocketAs" v-bind="props" icon="mdi-content-save-plus-outline" size="small" density="comfortable" variant="text" color="primary" @click="openSaveDialog(true)" />
                                </template>
                            </v-tooltip>
                        </div>
                        <div id="rocketName" class="rocket-name">
                            {{ rocketName || $t('rocket.untitled') }}
                            <v-chip v-if="dirty" size="x-small" variant="tonal" color="warning" class="ml-1">{{ $t('rocket.unsaved') }}</v-chip>
                        </div>
                        <v-spacer />
                        <v-tooltip location="bottom" :text="$t('tool.documentation')">
                            <template #activator="{ props }">
                                <v-btn id="btnRocketHelp" v-bind="props" icon="mdi-book-open-variant" size="small" density="comfortable" variant="tonal" color="primary" @click="$refs.helpDialog.show()" />
                            </template>
                        </v-tooltip>
                        <v-chip id="rocketMotorInfo" size="small" variant="tonal" color="accent" prepend-icon="mdi-fire" @click="selectPart('motor')">
                            {{ form.motor.name || $t('rocket.noMotorName') }}
                        </v-chip>
                    </div>
                    <div v-if="demo" id="rocketDemoBanner" class="demo-banner">
                        <v-icon size="18">mdi-play-circle-outline</v-icon>
                        <span>{{ $t('rocket.demoBanner') }}</span>
                    </div>

                    <div class="profile-area">
                        <svg v-if="profile" id="rocketProfile" class="rocket-profile" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet">
                            <path :d="svgPath(profile.nose)" class="rocket-part" :class="{ active: activePart === 'noseCone' }" @click="selectPart('noseCone')"><title>{{ $t('rocket.sections.noseCone') }}</title></path>
                            <rect v-bind="profile.body" class="rocket-part" :class="{ active: activePart === 'bodyTube' }" @click="selectPart('bodyTube')"><title>{{ $t('rocket.sections.bodyTube') }}</title></rect>
                            <rect v-if="profile.motor" v-bind="profile.motor" class="rocket-motor" :class="{ active: activePart === 'motor' }" @click="selectPart('motor')"><title>{{ $t('rocket.sections.motor') }}</title></rect>
                            <path v-for="(fin, index) in profile.fins" :key="index" :d="svgPath(fin)" class="rocket-part" :class="{ active: activePart === 'fins' }" @click="selectPart('fins')"><title>{{ $t('rocket.sections.fins') }}</title></path>
                            <line :x1="-margin" y1="0" :x2="profile.totalLength + margin" y2="0" class="rocket-axis" />
                            <!-- other masses: marker on the axis, label above the rocket -->
                            <g v-for="marker in massLayout.markers" :id="`massMarker-${marker.index}`" :key="`mass-${marker.index}`"
                               class="mass-marker" :class="{ active: activePart === null && activeMass === marker.index }" @click="selectMass(marker.index)">
                                <title>{{ marker.text }}</title>
                                <line :x1="marker.x" :y1="-markerSize" :x2="marker.labelX" :y2="massLabelY(marker.level) + markerSize * 0.6" class="mass-marker__leader" />
                                <path :d="massDiamond(marker.x)" class="mass-marker__diamond" />
                                <text :x="marker.labelX" :y="massLabelY(marker.level)" :font-size="massFontSize" class="mass-marker__label">{{ marker.text }}</text>
                            </g>
                            <g v-if="result" id="cgMarker">
                                <circle :cx="result.stability.liftoffCg" cy="0" :r="markerSize" class="marker-cg" />
                                <path :d="cgCross(result.stability.liftoffCg)" class="marker-cg-cross" />
                            </g>
                            <g v-if="result" id="cpMarker">
                                <circle :cx="result.stability.cp" cy="0" :r="markerSize" class="marker-cp" />
                                <circle :cx="result.stability.cp" cy="0" :r="markerSize / 3" class="marker-cp-dot" />
                            </g>
                            <!-- total length -->
                            <g class="dimension">
                                <line x1="0" :y1="dimensionY" :x2="profile.totalLength" :y2="dimensionY" />
                                <line x1="0" :y1="dimensionY - markerSize" x2="0" :y2="dimensionY + markerSize" />
                                <line :x1="profile.totalLength" :y1="dimensionY - markerSize" :x2="profile.totalLength" :y2="dimensionY + markerSize" />
                                <text :x="profile.totalLength / 2" :y="dimensionY - markerSize / 2" :font-size="markerSize * 1.8">{{ round(profile.totalLength, 0) }} mm</text>
                            </g>
                        </svg>
                        <div class="profile-legend">
                            <span><i class="legend-dot legend-cg" />{{ $t('rocket.legend.cg') }}</span>
                            <span><i class="legend-dot legend-cp" />{{ $t('rocket.legend.cp') }}</span>
                            <span><i class="legend-dot legend-motor" />{{ $t('rocket.legend.motor') }}</span>
                            <span v-if="massLayout.markers.length"><i class="legend-dot legend-mass" />{{ $t('rocket.legend.masses') }}</span>
                            <span v-if="!demo" class="text-medium-emphasis">{{ $t('rocket.legend.hint') }}</span>
                        </div>
                    </div>

                    <div id="rocketKpis" class="kpi-grid" :class="{ stale }">
                        <div class="kpi" :class="`kpi--${stabilityColor}`">
                            <div class="kpi__label">{{ $t('rocket.results.stabilityMargin') }}</div>
                            <div id="result-stabilityMargin" class="kpi__value">{{ result ? `${round(result.stability.stabilityMargin)} cal` : '-' }}</div>
                            <div id="result-status" class="kpi__hint">{{ result ? $t(`rocket.status.${result.stability.status}`) : '' }}</div>
                        </div>
                        <div class="kpi kpi--live">
                            <div class="kpi__label">{{ $t('rocket.results.liftoffMass') }}</div>
                            <div id="result-liftoffMass" class="kpi__value">{{ round(masses.liftoff, 0) }} g</div>
                            <div class="kpi__hint">{{ $t('rocket.mass.withoutMotor') }} {{ round(masses.structure, 0) }} g</div>
                        </div>
                        <div class="kpi">
                            <div class="kpi__label">{{ $t('rocket.results.apogee') }}</div>
                            <div id="result-apogee" class="kpi__value">{{ flight ? `${round(flight.apogee, 0)} m` : '-' }}</div>
                            <div class="kpi__hint">{{ flight ? `${round(flight.timeToApogee, 1)} s` : '' }}</div>
                        </div>
                        <div class="kpi">
                            <div class="kpi__label">{{ $t('rocket.results.maxVelocity') }}</div>
                            <div id="result-maxVelocity" class="kpi__value">{{ flight ? `${round(flight.maxVelocity, 1)} m/s` : '-' }}</div>
                            <div class="kpi__hint">{{ flight ? `Mach ${round(flight.maxMach)}` : '' }}</div>
                        </div>
                        <div class="kpi" :class="{ 'kpi--warning': hasWarning('LOW_RAIL_EXIT_VELOCITY') }">
                            <div class="kpi__label">{{ $t('rocket.results.railExitVelocity') }}</div>
                            <div id="result-railExitVelocity" class="kpi__value">{{ flight ? `${round(flight.railExitVelocity, 1)} m/s` : '-' }}</div>
                            <div class="kpi__hint">&ge; 15 m/s</div>
                        </div>
                        <div class="kpi" :class="{ 'kpi--warning': hasWarning('HIGH_LANDING_VELOCITY') }">
                            <div class="kpi__label">{{ $t('rocket.results.groundHitVelocity') }}</div>
                            <div id="result-groundHitVelocity" class="kpi__value">{{ flight ? `${round(flight.groundHitVelocity, 1)} m/s` : '-' }}</div>
                            <div class="kpi__hint">&le; 7 m/s</div>
                        </div>
                    </div>

                    <div v-if="invalidForm || errorMessage || (result && result.warnings.length) || !hasMotor(form)" class="px-5 pb-4">
                        <v-alert v-if="!hasMotor(form)" id="rocketNoMotor" type="info" density="compact" class="mb-2">
                            {{ $t('rocket.motorMissing') }}
                        </v-alert>
                        <v-alert v-if="invalidForm" id="rocketInvalidForm" type="error" density="compact" class="mb-2">
                            {{ $t('rocket.invalidForm') }}
                        </v-alert>
                        <v-alert v-if="errorMessage" id="rocketError" type="error" density="compact" class="mb-2">
                            {{ errorMessage }}<span v-if="errorDetail"> : {{ errorDetail }}</span>
                        </v-alert>
                        <!-- all the warnings in one block: the results stay close to the profile -->
                        <v-alert v-if="result && result.warnings.length" id="rocketWarnings" :type="warningsType" variant="tonal" density="compact" class="mb-2">
                            <ul class="warning-list">
                                <li v-for="warning in result.warnings" :key="warning">{{ $t(`rocket.warnings.${warning}`) }}</li>
                            </ul>
                        </v-alert>
                    </div>

                    <!-- design or comparison of the pinned simulations -->
                    <div v-if="!demo" class="view-bar">
                        <v-tabs v-model="view" color="primary" density="comfortable" class="view-tabs">
                            <v-tab id="viewDesign" value="design" prepend-icon="mdi-pencil-ruler">{{ $t('rocket.views.design') }}</v-tab>
                            <v-tab id="viewComparison" value="comparison" prepend-icon="mdi-chart-multiple">
                                {{ $t('rocket.views.comparison') }}
                                <v-chip id="comparisonCount" size="x-small" class="ml-2" :color="comparison.length ? 'primary' : undefined" variant="flat">
                                    {{ comparison.length }}/{{ maxCompared }}
                                </v-chip>
                            </v-tab>
                        </v-tabs>
                        <v-spacer />
                        <v-tooltip location="bottom" :text="pinHint">
                            <template #activator="{ props }">
                                <span v-bind="props" class="pin-action">
                                    <v-btn id="btnAddToComparison" variant="flat" color="primary" prepend-icon="mdi-pin-outline"
                                           :disabled="!canPin" @click="addCurrentToComparison">
                                        {{ $t('rocket.comparison.add') }}
                                    </v-btn>
                                </span>
                            </template>
                        </v-tooltip>
                    </div>
                </v-card>

                <v-row v-show="demo || view === 'design'">
                    <!-- Configuration -->
                    <v-col lg="5" md="6" cols="12">
                        <v-card>
                            <v-tabs v-model="tab" color="primary" grow density="comfortable">
                                <v-tab id="tabStructure" value="structure" prepend-icon="mdi-rocket-outline">{{ $t('rocket.tabs.structure') }}</v-tab>
                                <v-tab id="tabMotor" value="motor" prepend-icon="mdi-fire">{{ $t('rocket.tabs.motor') }}</v-tab>
                                <v-tab id="tabFlight" value="flight" prepend-icon="mdi-parachute-outline">{{ $t('rocket.tabs.flight') }}</v-tab>
                            </v-tabs>
                            <v-divider />
                            <v-form ref="rocketForm" :readonly="demo" class="pa-4" @submit.prevent="compute">
                                <v-window v-model="tab">
                                    <v-window-item value="structure" eager>
                                        <template v-for="section in structureSections" :key="section.key">
                                            <div class="form-section" :class="{ 'form-section--active': activePart === section.key }">{{ $t(`rocket.sections.${section.key}`) }}</div>
                                            <v-row class="field-grid">
                                                <v-col v-if="section.key === 'noseCone'" cols="12">
                                                    <v-select id="noseConeShape" v-model="form.noseCone.shape" :items="shapes" :label="$t('rocket.fields.shape')"
                                                              density="compact" variant="outlined" hide-details @focus="activePart = 'noseCone'" />
                                                </v-col>
                                                <v-col v-for="field in section.fields" :key="field.key" cols="12" sm="6">
                                                    <v-text-field :id="`${section.key}-${field.key}`" v-model="form[section.key][field.key]"
                                                                  :label="$t(`rocket.fields.${field.key}`)" :suffix="field.unit" :rules="field.rules"
                                                                  :hint="field.hint ? $t(`rocket.hints.${field.hint}`) : undefined"
                                                                  density="compact" variant="outlined" hide-details="auto" @focus="activePart = section.key" />
                                                </v-col>
                                                <v-col v-if="section.key === 'fins'" cols="12" sm="6">
                                                    <v-select id="fins-crossSection" v-model="form.fins.crossSection" :items="finCrossSections" :label="$t('rocket.fields.crossSection')"
                                                              density="compact" variant="outlined" hide-details @focus="activePart = 'fins'" />
                                                </v-col>
                                            </v-row>
                                        </template>

                                        <div class="form-section">{{ $t('rocket.sections.masses') }}</div>
                                        <p class="text-caption text-medium-emphasis mb-3">{{ $t('rocket.hints.position') }}</p>
                                        <v-row v-for="(mass, index) in form.masses" :key="index" class="field-grid align-center mass-row">
                                            <v-col cols="12" sm="5">
                                                <v-text-field :id="`mass-name-${index}`" v-model="mass.name" :label="$t('rocket.fields.name')" density="compact" variant="outlined" hide-details @focus="focusMass(index)" />
                                            </v-col>
                                            <v-col cols="5" sm="3">
                                                <v-text-field :id="`mass-mass-${index}`" v-model="mass.massInGram" :label="$t('rocket.fields.massInGram')" suffix="g"
                                                              :rules="rules.positiveOrZero" density="compact" variant="outlined" hide-details="auto" @focus="focusMass(index)" />
                                            </v-col>
                                            <v-col cols="5" sm="3">
                                                <v-text-field :id="`mass-position-${index}`" v-model="mass.position" :label="$t('rocket.fields.position')" suffix="mm"
                                                              :rules="rules.positiveOrZero" density="compact" variant="outlined" hide-details="auto" @focus="focusMass(index)" />
                                            </v-col>
                                            <v-col cols="2" sm="1" class="text-center">
                                                <v-btn v-if="!demo" icon="mdi-close" size="x-small" variant="text" :aria-label="$t('rocket.removeMass')" @click="form.masses.splice(index, 1)" />
                                            </v-col>
                                        </v-row>
                                        <v-btn v-if="!demo" id="btnAddMass" prepend-icon="mdi-plus" size="small" variant="tonal" color="primary" class="mt-3"
                                               @click="form.masses.push({ name: '', massInGram: 0, position: 0 })">
                                            {{ $t('rocket.addMass') }}
                                        </v-btn>
                                    </v-window-item>

                                    <v-window-item value="motor" eager>
                                        <div id="motorCard" class="motor-card">
                                            <div class="d-flex align-center ga-2">
                                                <v-icon color="accent">mdi-fire</v-icon>
                                                <router-link v-if="form.motor.motorId" id="motorName" :to="motorDesignLink" class="motor-link" :title="$t('rocket.editMotor')">
                                                    {{ form.motor.name || $t('rocket.noMotorName') }}<v-icon size="x-small" class="ml-1">mdi-pencil</v-icon>
                                                </router-link>
                                                <strong v-else id="motorName">{{ form.motor.name || $t('rocket.noMotorName') }}</strong>
                                            </div>
                                            <div v-if="motorFigures" class="motor-figures">
                                                <div><span>{{ $t('rocket.motor.totalImpulse') }}</span><b>{{ round(motorFigures.totalImpulse, 1) }} N.s</b></div>
                                                <div><span>{{ $t('rocket.motor.averageThrust') }}</span><b>{{ round(motorFigures.averageThrust, 1) }} N</b></div>
                                                <div><span>{{ $t('rocket.motor.burnTime') }}</span><b>{{ round(motorFigures.burnTime, 2) }} s</b></div>
                                                <div><span>{{ $t('rocket.propellantMass') }}</span><b id="propellantMass">{{ form.motor.propellantMassInGram }} g</b></div>
                                            </div>
                                            <p v-else class="text-caption mt-2">{{ $t('rocket.motorMissing') }}</p>
                                            <div v-if="!demo" class="d-flex flex-wrap ga-2 mt-3">
                                                <rocket-motor-menu size="small" variant="flat" :last-motor="computedMotor" :loading="motorLoading"
                                                                   @saved="$refs.motorSelect.show()" @catalog="$refs.thrustCurveSelect.show()" @eng="chooseEngFile" @last="useComputedMotor" />
                                                <v-btn v-if="form.motor.motorId" id="btnEditMotor" size="small" variant="tonal" color="primary" :to="motorDesignLink" prepend-icon="mdi-pencil">
                                                    {{ $t('rocket.editMotor') }}
                                                </v-btn>
                                            </div>
                                        </div>
                                        <div class="form-section">{{ $t('rocket.sections.motorMount') }}</div>
                                        <v-row class="field-grid">
                                            <v-col v-for="field in motorFields" :key="field.key" cols="12" sm="6">
                                                <v-text-field :id="`motor-${field.key}`" v-model="form.motor[field.key]" :label="$t(`rocket.fields.${field.key}`)"
                                                              :suffix="field.unit" :rules="field.rules" :hint="field.hint ? $t(`rocket.hints.${field.hint}`) : undefined"
                                                              density="compact" variant="outlined" hide-details="auto" @focus="activePart = 'motor'" />
                                            </v-col>
                                        </v-row>
                                    </v-window-item>

                                    <v-window-item value="flight" eager>
                                        <template v-for="section in flightSections" :key="section.key">
                                            <div class="form-section">{{ $t(`rocket.sections.${section.key}`) }}</div>
                                            <div v-if="section.key === 'recovery'" class="deployment-event">
                                                <div class="text-caption text-medium-emphasis mb-2">{{ $t('rocket.fields.deploymentEvent') }}</div>
                                                <v-btn-toggle id="flight-deploymentEvent" v-model="form.flight.deploymentEvent" mandatory divided :disabled="demo"
                                                              density="comfortable" variant="outlined" color="primary">
                                                    <v-btn id="deploymentBurnout" :value="DEPLOYMENT_BURNOUT" prepend-icon="mdi-fire">{{ $t('rocket.deployment.BURNOUT') }}</v-btn>
                                                    <v-btn id="deploymentApogee" :value="DEPLOYMENT_APOGEE" prepend-icon="mdi-chip">{{ $t('rocket.deployment.APOGEE') }}</v-btn>
                                                </v-btn-toggle>
                                            </div>
                                            <v-row class="field-grid">
                                                <v-col v-for="field in section.fields" :key="field.key" cols="12" sm="6">
                                                    <v-text-field :id="`flight-${field.key}`" v-model="form.flight[field.key]" :label="$t(`rocket.fields.${field.key}`)"
                                                                  :suffix="field.unit" :rules="field.rules" :hint="fieldHint(field)"
                                                                  persistent-hint density="compact" variant="outlined" hide-details="auto" @focus="activePart = null" />
                                                </v-col>
                                            </v-row>
                                        </template>
                                    </v-window-item>
                                </v-window>
                            </v-form>
                        </v-card>
                    </v-col>

                    <!-- Detailed results: flight first, then stability and masses -->
                    <v-col lg="7" md="6" cols="12">
                        <div :class="{ stale }">
                            <v-card v-if="flight" id="flightResult" class="mb-4">
                                <div class="result-header">
                                    <div>
                                        <div class="meteor-eyebrow">{{ $t('tool.simulation') }}</div>
                                        <h2 class="result-title">{{ $t('rocket.flight') }}</h2>
                                    </div>
                                </div>
                                <v-card-text>
                                    <v-table density="compact">
                                        <tbody>
                                            <tr v-for="row in flightRows" :key="row.key">
                                                <td>{{ $t(`rocket.results.${row.key}`) }}</td>
                                                <td :id="`result-${row.key}`" class="text-right font-weight-medium">{{ row.value }}</td>
                                            </tr>
                                        </tbody>
                                    </v-table>
                                </v-card-text>
                                <rocket-flight-chart :trajectory="flight.trajectory" />
                            </v-card>

                            <v-card v-if="result" id="stabilityResult" class="mb-4">
                                <div class="result-header">
                                    <div>
                                        <div class="meteor-eyebrow">{{ $t('tool.results') }}</div>
                                        <h2 class="result-title">{{ $t('rocket.stability') }}</h2>
                                    </div>
                                </div>
                                <v-card-text>
                                    <div class="stability-gauge" :aria-label="$t('rocket.results.stabilityMargin')">
                                        <div class="gauge-zone gauge-unstable" />
                                        <div class="gauge-zone gauge-stable" />
                                        <div class="gauge-zone gauge-overstable" />
                                        <div class="gauge-marker" :class="gaugeLabelClass(result.stability.stabilityMargin)" :style="{ left: `${gauge(result.stability.stabilityMargin)}%` }">
                                            <span>{{ $t('rocket.legend.liftoff') }} {{ round(result.stability.stabilityMargin, 1) }}</span>
                                        </div>
                                        <div class="gauge-marker gauge-marker--burnout" :class="gaugeLabelClass(result.stability.burnoutStabilityMargin)" :style="{ left: `${gauge(result.stability.burnoutStabilityMargin)}%` }">
                                            <span>{{ $t('rocket.legend.burnout') }} {{ round(result.stability.burnoutStabilityMargin, 1) }}</span>
                                        </div>
                                    </div>
                                    <div class="gauge-scale"><span>0</span><span>1</span><span>2</span><span>3</span><span>4 cal</span></div>
                                    <v-table density="compact" class="mt-4">
                                        <tbody>
                                            <tr v-for="row in stabilityRows" :key="row.key">
                                                <td>{{ $t(`rocket.results.${row.key}`) }}</td>
                                                <td :id="`result-${row.key}`" class="text-right font-weight-medium">{{ row.value }}</td>
                                            </tr>
                                        </tbody>
                                    </v-table>
                                </v-card-text>
                            </v-card>
                        </div>
                        <v-card id="massResult" class="mb-4">
                            <div class="result-header">
                                <div>
                                    <div class="meteor-eyebrow">{{ $t('rocket.mass.eyebrow') }}</div>
                                    <h2 class="result-title">{{ $t('rocket.mass.title') }}</h2>
                                </div>
                            </div>
                            <v-card-text>
                                <div class="mass-bar" aria-hidden="true">
                                    <div v-for="part in masses.parts" :key="part.key" :class="`mass-bar__part mass--${part.key}`" :style="{ width: `${part.percent}%` }" />
                                </div>
                                <v-table density="compact" class="mt-3 mass-table">
                                    <tbody>
                                        <tr v-for="part in masses.parts" :key="part.key">
                                            <td><i :class="`mass-dot mass--${part.key}`" />{{ $t(`rocket.mass.${part.key}`) }}</td>
                                            <td :id="`mass-${part.key}`" class="text-right">{{ round(part.mass, 0) }} g</td>
                                            <td class="text-right text-medium-emphasis mass-percent">{{ round(part.percent, 0) }} %</td>
                                        </tr>
                                        <tr class="mass-total">
                                            <td>{{ $t('rocket.mass.withoutMotor') }}</td>
                                            <td id="mass-structure" class="text-right">{{ round(masses.structure, 0) }} g</td>
                                            <td />
                                        </tr>
                                        <tr class="mass-total">
                                            <td>{{ $t('rocket.results.burnoutMass') }}</td>
                                            <td id="mass-burnout" class="text-right">{{ round(masses.burnout, 0) }} g</td>
                                            <td />
                                        </tr>
                                        <tr class="mass-total mass-total--main">
                                            <td>{{ $t('rocket.results.liftoffMass') }}</td>
                                            <td id="mass-liftoff" class="text-right">{{ round(masses.liftoff, 0) }} g</td>
                                            <td />
                                        </tr>
                                    </tbody>
                                </v-table>
                            </v-card-text>
                        </v-card>
                        <p class="text-caption text-medium-emphasis">{{ $t('rocket.disclaimer') }}</p>
                    </v-col>
                </v-row>

                <template v-if="!demo && view === 'comparison'">
                    <v-card v-if="!comparison.length" id="comparisonEmpty" class="comparison-empty mb-4">
                        <v-icon size="48" color="primary">mdi-chart-multiple</v-icon>
                        <h2 class="result-title mt-3">{{ $t('rocket.comparison.emptyTitle', { max: maxCompared }) }}</h2>
                        <ol class="comparison-steps mt-4">
                            <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                            <li><v-icon size="18" color="primary">mdi-pin-outline</v-icon><span v-html="$t('rocket.comparison.step1')" /></li>
                            <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                            <li><v-icon size="18" color="primary">mdi-pencil-ruler</v-icon><span v-html="$t('rocket.comparison.step2')" /></li>
                            <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                            <li><v-icon size="18" color="primary">mdi-chart-line</v-icon><span v-html="$t('rocket.comparison.step3')" /></li>
                        </ol>
                        <v-btn id="btnPinFromEmpty" class="mt-5" color="primary" variant="flat" prepend-icon="mdi-pin-outline" :disabled="!canPin" @click="addCurrentToComparison">
                            {{ $t('rocket.comparison.pinCurrent') }}
                        </v-btn>
                    </v-card>
                    <v-card v-else id="comparisonResult" class="mb-4">
                        <div class="result-header">
                            <div>
                                <div class="meteor-eyebrow">{{ $t('tool.simulation') }}</div>
                                <h2 class="result-title">{{ $t('rocket.comparison.title') }}</h2>
                            </div>
                            <v-spacer />
                            <v-btn id="btnBackToDesign" size="small" variant="tonal" color="primary" prepend-icon="mdi-pencil-ruler" @click="view = 'design'">
                                {{ $t('rocket.comparison.backToDesign') }}
                            </v-btn>
                            <v-btn id="btnClearComparison" size="small" variant="text" color="error" prepend-icon="mdi-delete-sweep-outline" @click="clearComparison">
                                {{ $t('rocket.comparison.clear') }}
                            </v-btn>
                        </div>
                        <v-card-text>
                            <v-table density="compact" class="comparison-table">
                                <thead>
                                    <tr>
                                        <th>{{ $t('common.name') }}</th>
                                        <th>{{ $t('rocket.sections.motor') }}</th>
                                        <th class="text-right">{{ $t('rocket.results.liftoffMass') }}</th>
                                        <th class="text-right">{{ $t('rocket.results.stabilityMargin') }}</th>
                                        <th class="text-right">{{ $t('rocket.results.apogee') }}</th>
                                        <th class="text-right">{{ $t('rocket.results.maxVelocity') }}</th>
                                        <th class="text-right">{{ $t('rocket.results.railExitVelocity') }}</th>
                                        <th class="text-right">{{ $t('rocket.results.groundHitVelocity') }}</th>
                                        <th />
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(entry, index) in comparisonRows" :id="`comparison-${index}`" :key="entry.id"
                                        :class="{ 'comparison-current': entry.current, 'comparison-hovered': hoveredComparison === index }"
                                        @mouseenter="hoveredComparison = index" @mouseleave="hoveredComparison = null">
                                        <td class="comparison-label">
                                            <i class="comparison-swatch" :class="{ 'comparison-swatch--current': entry.current }"
                                               :style="{ borderTopColor: comparisonColor(index) }" />
                                            <span v-if="entry.current">{{ $t('rocket.comparison.current') }}</span>
                                            <input v-else :id="`comparison-label-${index}`" v-model.lazy="entry.label" class="comparison-input" maxlength="60"
                                                   :aria-label="$t('common.name')" @change="saveComparison">
                                        </td>
                                        <td>{{ entry.motorName || '-' }}</td>
                                        <td class="text-right">{{ round(entry.liftoffMass, 0) }} g</td>
                                        <td class="text-right">{{ entry.stabilityMargin == null ? '-' : `${round(entry.stabilityMargin)} cal` }}</td>
                                        <td v-for="key in comparedKeys" :key="key" class="text-right" :class="{ 'comparison-best': bestComparison[key] === entry.id }">
                                            {{ comparedValue(entry, key) }}
                                        </td>
                                        <td class="text-right">
                                            <v-btn v-if="!entry.current" icon="mdi-close" size="x-small" variant="text" :aria-label="$t('rocket.comparison.remove')"
                                                   @click="removeComparison(entry.id)" />
                                        </td>
                                    </tr>
                                </tbody>
                            </v-table>
                            <div class="d-flex align-center flex-wrap ga-2 mt-4">
                                <v-btn-toggle id="comparisonField" v-model="comparisonField" mandatory divided density="compact" variant="outlined" color="primary">
                                    <v-btn value="altitude">{{ $t('rocket.chart.altitude') }}</v-btn>
                                    <v-btn value="velocity">{{ $t('rocket.chart.velocity') }}</v-btn>
                                </v-btn-toggle>
                                <span class="text-caption text-medium-emphasis">{{ $t('rocket.comparison.hint') }}</span>
                            </div>
                        </v-card-text>
                        <rocket-comparison-chart :simulations="comparisonSeries" :field="comparisonField" :highlighted="hoveredComparison"
                                                 @hover="hoveredComparison = $event" />
                    </v-card>
                </template>
            </template>

            <!-- Save as -->
            <v-dialog v-model="saveDialog" max-width="500">
                <v-card>
                    <v-card-title class="dialog-title">{{ $t('rocket.saveAs') }}</v-card-title>
                    <v-card-text>
                        <v-form ref="saveForm" @submit.prevent="confirmSave">
                            <v-text-field id="rocketNameInput" v-model="saveName" :label="$t('common.name')" :rules="nameRules" variant="outlined" density="compact" autofocus />
                            <v-textarea id="rocketDescriptionInput" v-model="saveDescription" :label="$t('common.description')" :rules="descriptionRules"
                                        variant="outlined" density="compact" rows="2" auto-grow />
                        </v-form>
                    </v-card-text>
                    <v-card-actions>
                        <v-spacer />
                        <v-btn @click="saveDialog = false">{{ $t('common.cancel') }}</v-btn>
                        <v-btn id="btnConfirmSaveRocket" color="primary" variant="flat" :loading="saving" @click="confirmSave">{{ $t('common.save') }}</v-btn>
                    </v-card-actions>
                </v-card>
            </v-dialog>

            <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="4000" location="bottom right">
                {{ snackbarText }}
                <template v-if="snackbarAction" #actions>
                    <v-btn id="btnSnackbarAction" variant="text" @click="snackbar = false; snackbarAction.run()">{{ snackbarAction.text }}</v-btn>
                </template>
            </v-snackbar>
            <rocket-select ref="rocketSelect" @open="openRocket" @deleted="rocketDeleted" />
            <rocket-motor-select ref="motorSelect" @select="chooseSavedMotor" />
            <rocket-help-dialog ref="helpDialog" />
            <thrust-curve-motor-select ref="thrustCurveSelect" @select="useImportedMotor" />

            <!-- .eng file (RASP): commercial motors of thrustcurve.org, OpenRocket... -->
            <input id="engFileInput" ref="engInput" type="file" accept=".eng,.ENG,.txt" class="d-none" @change="importEngFile">
            <v-dialog v-model="engDialog" max-width="600">
                <v-card>
                    <v-card-title class="dialog-title">{{ $t('rocket.eng.chooseTitle') }}</v-card-title>
                    <v-card-text>
                        <v-list id="engMotorList" density="compact">
                            <v-list-item v-for="(motor, index) in engMotors" :id="`engMotor-${index}`" :key="index" :title="`${motor.manufacturer} ${motor.name}`"
                                         :subtitle="`${motor.diameter} x ${motor.length} mm · ${round(motorTotalImpulse(motor), 1)} N.s`"
                                         prepend-icon="mdi-fire"
                                         @click="useEngMotor(motor)" />
                        </v-list>
                    </v-card-text>
                    <v-card-actions>
                        <v-spacer />
                        <v-btn @click="engDialog = false">{{ $t('common.cancel') }}</v-btn>
                    </v-card-actions>
                </v-card>
            </v-dialog>
        </v-container>
    </v-layout>
</template>

<script>
import Axios from 'axios'
import { defineAsyncComponent } from 'vue'
import { mapState } from 'pinia'
import { CHART_COLORS } from '@/modules/chartColors.mjs'
import { useComputationStore } from '@/stores/computation.js'
import RocketSelect from '@/components/rocket/RocketSelect.vue'
import RocketHelpDialog from '@/components/rocket/RocketHelpDialog.vue'
import RocketMotorSelect from '@/components/rocket/RocketMotorSelect.vue'
import RocketMotorMenu from '@/components/rocket/RocketMotorMenu.vue'
import ThrustCurveMotorSelect from '@/components/rocket/ThrustCurveMotorSelect.vue'
import { motorFromEng, parseEngFile } from '@/modules/engFile.mjs'
import {
    addToComparison,
    bestEntries,
    canAddToComparison,
    comparisonEntry,
    MAX_COMPARED_SIMULATIONS,
    readComparison,
    removeFromComparison,
    writeComparison
} from '@/modules/simulationComparison.mjs'
import { greaterOrEqualsThanRule, greaterThanRule, rangeRule, stringMaxLengthRule, stringRequiredMaxLengthRule } from '@/modules/formValidationRules.mjs'
import { demoRocket, demoRocketName, demoRocketResult } from '@/modules/dataRocketDemo.mjs'
import {
    applyMotor,
    buildRocketRequest,
    buildSavedRocket,
    defaultRocket,
    formFromSavedRocket,
    hasMotor,
    massBreakdown,
    massMarkers,
    DEPLOYMENT_BURNOUT,
    DEPLOYMENT_APOGEE,
    FIN_CROSS_SECTIONS,
    motorFromComputation,
    motorFromSavedMotor,
    motorSummary,
    NOSE_CONE_SHAPES,
    pointsToSvgPath,
    rocketProfile,
    round,
    savedMotorComputation,
    stabilityGaugePercent
} from '@/modules/rocketDesign.mjs'

// the rocket being designed is kept between two visits of the page
const STORAGE_KEY = 'meteor-rocket-design'
// delay between the last change and the automatic computation
const COMPUTE_DELAY = 600

const WARNING_ERRORS = ['UNSTABLE', 'NO_LIFTOFF', 'DEPLOYMENT_AFTER_LANDING']

// ECharts is loaded with the charts, after the form: the form is displayed at once
const RocketFlightChart = defineAsyncComponent(() => import('@/components/rocket/RocketFlightChart.vue'))
const RocketComparisonChart = defineAsyncComponent(() => import('@/components/rocket/RocketComparisonChart.vue'))

export default {
    name: 'RocketDesignTool',
    components: { RocketFlightChart, RocketSelect, RocketHelpDialog, RocketMotorSelect, RocketComparisonChart, RocketMotorMenu, ThrustCurveMotorSelect },
    props: {
        // demo: Horizon and its result, read only and without the backend
        demo: {
            type: Boolean,
            default: false
        }
    },
    data() {
        const positive = greaterThanRule(0)
        const positiveOrZero = greaterOrEqualsThanRule(0)
        const optionalFinThickness = [value => value === null || value === '' || (!isNaN(value) && Number(value) > 0 && Number(value) <= 50) || this.$t('validation.range', { min: 0, max: 50 })]
        const optional = [value => value === null || value === '' || (!isNaN(value) && Number(value) >= 0) || this.$t('validation.greaterOrEqual', { min: 0 })]
        return {
            form: null,
            rocketId: null,
            rocketName: null,
            rocketDescription: null,
            dirty: false,
            result: null,
            stale: false,
            loading: false,
            saving: false,
            // computation of the saved motor chosen for the rocket
            motorLoading: false,
            // a field is invalid: the results displayed are not updated
            invalidForm: false,
            errorMessage: null,
            errorDetail: null,
            tab: 'structure',
            activePart: null,
            activeMass: null,
            saveDialog: false,
            saveName: '',
            saveDescription: '',
            snackbar: false,
            snackbarText: '',
            snackbarColor: 'success',
            // button of the snackbar: { text, run }
            snackbarAction: null,
            // design of the rocket or comparison of the pinned simulations
            view: 'design',
            margin: 10,
            rules: { positive, positiveOrZero },
            nameRules: stringRequiredMaxLengthRule(256),
            descriptionRules: stringMaxLengthRule(1000),
            structureSections: [
                { key: 'noseCone', fields: [
                    { key: 'length', unit: 'mm', rules: positive },
                    { key: 'massInGram', unit: 'g', rules: positiveOrZero }] },
                { key: 'bodyTube', fields: [
                    { key: 'length', unit: 'mm', rules: positive },
                    { key: 'diameter', unit: 'mm', rules: positive },
                    { key: 'massInGram', unit: 'g', rules: positiveOrZero }] },
                { key: 'fins', fields: [
                    { key: 'count', unit: '', rules: rangeRule(3, 8) },
                    { key: 'massInGram', unit: 'g', rules: positiveOrZero, hint: 'finsMass' },
                    { key: 'rootChord', unit: 'mm', rules: positive },
                    { key: 'tipChord', unit: 'mm', rules: positiveOrZero },
                    { key: 'span', unit: 'mm', rules: positive },
                    { key: 'sweepLength', unit: 'mm', rules: positiveOrZero, hint: 'sweepLength' },
                    { key: 'distanceFromAftEnd', unit: 'mm', rules: positiveOrZero },
                    { key: 'thickness', unit: 'mm', rules: optionalFinThickness, hint: 'finThickness' }] }
            ],
            motorFields: [
                { key: 'length', unit: 'mm', rules: positive },
                { key: 'diameter', unit: 'mm', rules: positive },
                { key: 'dryMassInGram', unit: 'g', rules: positiveOrZero, hint: 'dryMass' }
            ],
            flightSections: [
                { key: 'launch', fields: [
                    { key: 'railLengthInMeter', unit: 'm', rules: positiveOrZero },
                    { key: 'launchAltitudeInMeter', unit: 'm', rules: rangeRule(0, 5000) },
                    { key: 'dragCoefficient', unit: '', rules: rangeRule(0.1, 2), hint: 'dragCoefficient' }] },
                { key: 'recovery', fields: [
                    { key: 'parachuteDiameter', unit: 'mm', rules: optional, hint: 'parachuteDiameter' },
                    { key: 'parachuteDragCoefficient', unit: '', rules: rangeRule(0.1, 3) },
                    { key: 'ejectionDelayInSecond', unit: 's', rules: optional, hint: 'ejectionDelay' }] }
            ],
            DEPLOYMENT_BURNOUT,
            DEPLOYMENT_APOGEE,
            // pinned simulations, kept in the browser
            comparison: readComparison(localStorage),
            comparisonField: 'altitude',
            // index of the simulation hovered in the comparison table or chart, null when none
            hoveredComparison: null,
            comparedKeys: ['apogee', 'maxVelocity', 'railExitVelocity', 'groundHitVelocity'],
            maxCompared: MAX_COMPARED_SIMULATIONS,
            // motors of the imported .eng file, chosen in a dialog when the file has several motors
            engMotors: [],
            engDialog: false
        }
    },
    computed: {
        ...mapState(useComputationStore, ['currentComputation', 'previousMotors', 'currentMotorId']),
        computedMotor() {
            return motorFromComputation(this.currentComputation, this.previousMotors[0], this.currentMotorId)
        },
        // the motor design screen opens the saved motor of the rocket
        motorDesignLink() {
            const motorId = this.form?.motor?.motorId
            return motorId ? { path: '/motorDesign', query: { motorId } } : '/motorDesign'
        },
        flight() {
            return this.result?.flight || null
        },
        shapes() {
            return NOSE_CONE_SHAPES.map(shape => ({ value: shape, title: this.$t(`rocket.shapes.${shape}`) }))
        },
        finCrossSections() {
            return FIN_CROSS_SECTIONS.map(crossSection => ({ value: crossSection, title: this.$t(`rocket.finCrossSections.${crossSection}`) }))
        },
        profile() {
            return this.form ? rocketProfile(this.form) : null
        },
        masses() {
            return massBreakdown(this.form)
        },
        motorFigures() {
            return motorSummary(this.form?.motor?.thrustCurve)
        },
        markerSize() {
            return this.profile ? Math.max(this.profile.totalLength / 110, 2) : 2
        },
        massFontSize() {
            return this.markerSize * 1.8
        },
        massLayout() {
            return this.profile ? massMarkers(this.form.masses, this.profile.totalLength, this.massFontSize) : { markers: [], levelCount: 0 }
        },
        dimensionY() {
            return this.profile.maxHalfHeight + this.markerSize * 3
        },
        viewBox() {
            const p = this.profile
            const labels = this.massLayout.levelCount
            const top = labels ? -this.massLabelY(labels - 1) + this.massFontSize + this.markerSize : p.maxHalfHeight + this.markerSize * 2
            const bottom = this.dimensionY + this.markerSize * 2
            return `${-this.margin} ${-top} ${p.totalLength + 2 * this.margin} ${top + bottom}`
        },
        stabilityColor() {
            const status = this.result?.stability.status
            return status === 'STABLE' ? 'success' : status === 'UNSTABLE' ? 'error' : status ? 'warning' : 'neutral'
        },
        stabilityRows() {
            const s = this.result.stability
            return [
                { key: 'burnoutStabilityMargin', value: `${round(s.burnoutStabilityMargin)} cal` },
                { key: 'cp', value: `${round(s.cp, 1)} mm` },
                { key: 'liftoffCg', value: `${round(s.liftoffCg, 1)} mm` },
                { key: 'burnoutCg', value: `${round(s.burnoutCg, 1)} mm` }
            ]
        },
        canCompare() {
            return !!this.flight && canAddToComparison(this.comparison)
        },
        // the simulation displayed must match the form
        canPin() {
            return this.canCompare && !this.stale && !this.loading
        },
        pinHint() {
            if (!this.flight) return this.$t('rocket.comparison.noResult')
            if (!canAddToComparison(this.comparison)) return this.$t('rocket.comparison.full', { max: this.maxCompared })
            return this.$t('rocket.comparison.addHint')
        },
        warningsType() {
            return this.result.warnings.some(warning => WARNING_ERRORS.includes(warning)) ? 'error' : 'warning'
        },
        // current simulation (not pinned) first, then the pinned ones
        currentComparisonEntry() {
            return this.result && !this.stale ? comparisonEntry(this.result, this.form, this.rocketName, 'current') : null
        },
        comparisonRows() {
            const current = this.currentComparisonEntry
            return current ? [{ ...current, current: true }, ...this.comparison] : this.comparison
        },
        bestComparison() {
            return bestEntries(this.comparisonRows)
        },
        comparisonSeries() {
            return this.comparisonRows.map((entry, index) => ({
                name: entry.current ? this.$t('rocket.comparison.current') : entry.label,
                trajectory: entry.trajectory,
                dashed: !!entry.current,
                color: this.comparisonColor(index)
            }))
        },
        flightRows() {
            const f = this.flight
            return [
                { key: 'maxAcceleration', value: `${round(f.maxAcceleration, 0)} m/s² (${round(f.maxAcceleration / 9.80665, 1)} G)` },
                { key: 'burnoutAltitude', value: `${round(f.burnoutAltitude, 0)} m` },
                { key: 'optimalEjectionDelay', value: `${round(f.optimalEjectionDelay, 1)} s` },
                { key: 'deploymentAltitude', value: f.deploymentAltitude == null ? '-' : `${round(f.deploymentAltitude, 0)} m` },
                { key: 'deploymentVelocity', value: f.deploymentVelocity == null ? '-' : `${round(f.deploymentVelocity, 1)} m/s` },
                { key: 'flightTime', value: `${round(f.flightTime, 0)} s` }
            ]
        }
    },
    watch: {
        // the demo and the design screen share the component instance
        demo() {
            clearTimeout(this.computeTimer)
            this.form = null
            this.init()
            if (this.form && !this.demo) this.scheduleCompute()
        },
        form: {
            deep: true,
            handler() {
                if (this.demo) return
                this.dirty = true
                this.saveDraft()
                this.scheduleCompute()
            }
        }
    },
    created() {
        this.init()
    },
    mounted() {
        if (this.form && !this.demo) this.scheduleCompute()
    },
    beforeUnmount() {
        clearTimeout(this.computeTimer)
    },
    methods: {
        round,
        hasMotor,
        init() {
            if (this.demo) {
                this.loadDemo()
            } else if (!this.restoreDraft() && this.computedMotor) {
                this.form = defaultRocket(this.computedMotor)
            }
        },
        loadDemo() {
            this.form = formFromSavedRocket(demoRocket)
            this.rocketId = null
            this.rocketName = demoRocketName
            this.rocketDescription = null
            this.result = demoRocketResult
            this.invalidForm = false
            this.errorMessage = null
            this.stale = false
            this.$nextTick(() => {
                this.dirty = false
            })
        },
        svgPath(points) {
            return pointsToSvgPath(points)
        },
        gauge(margin) {
            return stabilityGaugePercent(margin)
        },
        // near an end of the gauge, the label goes inside the gauge instead of being centered on the marker
        gaugeLabelClass(margin) {
            const percent = stabilityGaugePercent(margin)
            return { 'gauge-marker--start': percent < 15, 'gauge-marker--end': percent > 85 }
        },
        cgCross(x) {
            const r = this.markerSize
            return `M${x - r},0 L${x + r},0 M${x},${-r} L${x},${r}`
        },
        hasWarning(warning) {
            return !!this.result?.warnings.includes(warning)
        },
        // baseline of the mass labels, level 0 is the closest to the rocket
        massLabelY(level) {
            return -(this.profile.maxHalfHeight + this.markerSize * 3 + level * this.massFontSize * 1.6)
        },
        massDiamond(x) {
            const size = this.markerSize * 0.9
            return `M${x},${-size} L${x + size},0 L${x},${size} L${x - size},0 Z`
        },
        focusMass(index) {
            this.activePart = null
            this.activeMass = index
        },
        selectMass(index) {
            this.focusMass(index)
            this.view = 'design'
            this.tab = 'structure'
            this.$nextTick(() => document.getElementById(`mass-name-${index}`)?.focus())
        },
        fieldHint(field) {
            if (!field.hint) return undefined
            const after = field.hint === 'ejectionDelay' && this.form.flight.deploymentEvent === DEPLOYMENT_APOGEE
            return this.$t(`rocket.hints.${after ? 'ejectionDelayApogee' : field.hint}`)
        },
        selectPart(part) {
            this.activePart = part
            this.view = 'design'
            this.tab = part === 'motor' ? 'motor' : 'structure'
        },
        notify(text, color = 'success', action = null) {
            this.snackbarText = text
            this.snackbarColor = color
            this.snackbarAction = action
            this.snackbar = true
        },
        // a new rocket, the form watcher must not flag it as modified
        loadForm(form, { id = null, name = null, description = null } = {}) {
            this.form = form
            this.rocketId = id
            this.rocketName = name
            this.rocketDescription = description
            this.result = null
            this.invalidForm = false
            this.errorMessage = null
            this.$nextTick(() => {
                this.dirty = false
                this.saveDraft()
            })
        },
        newRocket() {
            this.loadForm(defaultRocket(this.computedMotor))
        },
        openRocket(saved) {
            this.loadForm(formFromSavedRocket(saved.rocket), saved)
            this.tab = 'structure'
        },
        rocketDeleted(rocket) {
            if (rocket.id === this.rocketId) {
                this.rocketId = null
                this.dirty = true
                this.saveDraft()
            }
        },
        comparedValue(entry, key) {
            const value = entry[key]
            if (value == null) return '-'
            return key === 'apogee' ? `${round(value, 0)} m` : `${round(value, 1)} m/s`
        },
        addCurrentToComparison() {
            const label = [this.rocketName || this.$t('rocket.untitled'), this.form.motor.name].filter(Boolean).join(' · ')
            this.comparison = addToComparison(this.comparison, comparisonEntry(this.result, this.form, label))
            this.saveComparison()
            if (this.view !== 'comparison') {
                this.notify(this.$t('rocket.comparison.added', { count: this.comparison.length, max: this.maxCompared }), 'success',
                    { text: this.$t('rocket.comparison.show'), run: () => { this.view = 'comparison' } })
            }
        },
        // color of the simulation on the comparison chart, shown in the table too
        comparisonColor(index) {
            return CHART_COLORS[index % CHART_COLORS.length]
        },
        removeComparison(id) {
            this.comparison = removeFromComparison(this.comparison, id)
            this.saveComparison()
        },
        clearComparison() {
            this.comparison = []
            this.saveComparison()
        },
        saveComparison() {
            writeComparison(localStorage, this.comparison)
        },
        chooseEngFile() {
            this.$refs.engInput.click()
        },
        async importEngFile(event) {
            const file = event.target.files?.[0]
            // the same file can be chosen again
            event.target.value = ''
            if (!file) return
            try {
                const motors = parseEngFile(await file.text())
                if (motors.length === 1) {
                    this.useEngMotor(motors[0])
                } else {
                    this.engMotors = motors
                    this.engDialog = true
                }
            } catch (error) {
                console.error(error)
                this.notify(this.$t('rocket.eng.invalid', { name: file.name, detail: error.message }), 'error')
            }
        },
        useEngMotor(engMotor) {
            this.engDialog = false
            this.useImportedMotor(motorFromEng(engMotor))
        },
        // motor of a .eng file or of thrustcurve.org
        useImportedMotor(motor) {
            if (this.form) {
                applyMotor(this.form, motor)
            } else {
                this.loadForm(defaultRocket(motor))
            }
            this.tab = 'motor'
            this.notify(this.$t('rocket.eng.imported', { name: motor.description }))
        },
        motorTotalImpulse(engMotor) {
            return motorSummary(engMotor.thrustCurve)?.totalImpulse || 0
        },
        useComputedMotor() {
            applyMotor(this.form, this.computedMotor)
        },
        // the thrust curve of a saved motor comes from its computation, the motor design screen is not needed
        async chooseSavedMotor(savedMotor) {
            this.motorLoading = true
            try {
                const { url, request, config } = savedMotorComputation(savedMotor)
                const response = await Axios.post(url, request)
                const motor = motorFromSavedMotor(response.data, savedMotor, config)
                if (!motor) {
                    this.notify(this.$t('rocket.motorList.computeFailed', { name: savedMotor.name }), 'error')
                } else if (this.form) {
                    applyMotor(this.form, motor)
                } else {
                    this.loadForm(defaultRocket(motor))
                }
            } catch (error) {
                console.error(error)
                if (!(error.response && error.response.status === 401)) {
                    const detail = error.response?.data?.detail
                    const message = this.$t('rocket.motorList.computeFailed', { name: savedMotor.name })
                    this.notify(detail ? `${message} : ${detail}` : message, 'error')
                }
            } finally {
                this.motorLoading = false
            }
        },
        saveDraft() {
            if (!this.form || this.demo) return
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                form: this.form, id: this.rocketId, name: this.rocketName, description: this.rocketDescription, dirty: this.dirty
            }))
        },
        restoreDraft() {
            try {
                const draft = JSON.parse(localStorage.getItem(STORAGE_KEY))
                if (!draft?.form) return false
                this.loadForm(formFromSavedRocket(draft.form), draft)
                this.$nextTick(() => {
                    this.dirty = !!draft.dirty
                })
                return true
            } catch {
                return false
            }
        },
        scheduleCompute() {
            this.stale = !!this.result
            clearTimeout(this.computeTimer)
            this.computeTimer = setTimeout(() => this.compute(), COMPUTE_DELAY)
        },
        async compute() {
            if (this.demo || !this.form || !hasMotor(this.form)) return
            const { valid } = await this.$refs.rocketForm.validate()
            this.invalidForm = !valid
            if (!valid) return
            this.loading = true
            try {
                const response = await Axios.post('/rocket/compute', buildRocketRequest(this.form))
                this.result = response.data
                this.errorMessage = null
                this.errorDetail = null
                this.stale = false
            } catch (error) {
                console.error(error)
                if (!(error.response && error.response.status === 401)) {
                    this.errorMessage = error.response?.data?.message || this.$t('run.unknownError')
                    this.errorDetail = error.response?.data?.detail
                }
            } finally {
                this.loading = false
            }
        },
        save() {
            if (this.rocketId) {
                this.persist(this.rocketName, this.rocketDescription, this.rocketId)
            } else {
                this.openSaveDialog(false)
            }
        },
        openSaveDialog(copy) {
            this.saveName = this.rocketName && copy ? `${this.rocketName} (2)` : (this.rocketName || '')
            this.saveDescription = this.rocketDescription || ''
            this.saveDialog = true
        },
        async confirmSave() {
            const { valid } = await this.$refs.saveForm.validate()
            if (valid) {
                await this.persist(this.saveName, this.saveDescription, null)
            }
        },
        async persist(name, description, id) {
            this.saving = true
            const request = { name, description, rocket: buildSavedRocket(this.form) }
            try {
                const response = id ? await Axios.put(`/rockets/${id}`, request) : await Axios.post('/rockets', request)
                this.rocketId = response.data.id
                this.rocketName = response.data.name
                this.rocketDescription = response.data.description
                this.dirty = false
                this.saveDraft()
                this.saveDialog = false
                this.notify(this.$t('rocket.saved'))
            } catch (error) {
                console.error(error)
                this.notify(error.response?.data?.detail || this.$t('rocket.saveFailed'), 'error')
            } finally {
                this.saving = false
            }
        }
    }
}
</script>

<style scoped>
/* same page, toolbar and card headers as the motor design screen (styles scoped in MotorDesignTool.vue) */
.design-tool {
    background: rgb(var(--v-theme-background));
}
.form-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--meteor-border);
}
.demo-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    padding: 10px 16px;
    font-size: .85rem;
    color: rgba(15, 23, 42, .7);
    background: rgba(242, 107, 29, .06);
    border-bottom: 1px solid var(--meteor-border);
}
.form-toolbar__group {
    display: flex;
    gap: 2px;
}
.result-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 18px 20px 8px;
}
.result-title {
    font-size: 1.3rem;
    line-height: 1.2;
    color: #0F172A;
}
.empty-state {
    max-width: 680px;
    margin-top: 48px;
    padding: 40px 32px;
    text-align: center;
}
.overview-card {
    position: relative;
}
.rocket-name {
    font-weight: 600;
    margin-left: 8px;
}
.profile-area {
    padding: 12px 20px 4px;
}
.rocket-profile {
    display: block;
    width: 100%;
    max-height: 240px;
}
.rocket-part {
    fill: rgba(54, 81, 212, 0.12);
    stroke: rgb(var(--v-theme-primary));
    stroke-width: 1.5;
    vector-effect: non-scaling-stroke;
    cursor: pointer;
    transition: fill .2s;
}
.rocket-part:hover,
.rocket-part.active {
    fill: rgba(242, 107, 29, 0.25);
    stroke: rgb(var(--v-theme-accent));
}
.rocket-motor {
    fill: rgba(242, 107, 29, 0.18);
    stroke: rgb(var(--v-theme-accent));
    stroke-dasharray: 4 2;
    vector-effect: non-scaling-stroke;
    cursor: pointer;
}
.rocket-motor.active,
.rocket-motor:hover {
    fill: rgba(242, 107, 29, 0.4);
}
.rocket-axis {
    stroke: #94A3B8;
    stroke-dasharray: 6 4;
    vector-effect: non-scaling-stroke;
}
.marker-cg {
    fill: #fff;
    stroke: #1D4ED8;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
}
.marker-cg-cross {
    stroke: #1D4ED8;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
}
.marker-cp {
    fill: #fff;
    stroke: #DC2626;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
}
.marker-cp-dot {
    fill: #DC2626;
}
.motor-link {
    font-weight: 600;
    color: rgb(var(--v-theme-primary));
    text-decoration: none;
}
.motor-link:hover {
    text-decoration: underline;
}
.deployment-event {
    margin: 4px 0 8px;
}
.mass-marker {
    cursor: pointer;
}
.mass-marker__diamond {
    fill: #64748B;
    stroke: #fff;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
}
.mass-marker__leader {
    stroke: #94A3B8;
    stroke-dasharray: 3 2;
    vector-effect: non-scaling-stroke;
}
.mass-marker__label {
    fill: #334155;
    text-anchor: middle;
}
.mass-marker:hover .mass-marker__diamond,
.mass-marker.active .mass-marker__diamond {
    fill: rgb(var(--v-theme-accent));
}
.mass-marker:hover .mass-marker__label,
.mass-marker.active .mass-marker__label {
    fill: rgb(var(--v-theme-accent));
    font-weight: 600;
}
.mass-marker:hover .mass-marker__leader,
.mass-marker.active .mass-marker__leader {
    stroke: rgb(var(--v-theme-accent));
}
.dimension line {
    stroke: #64748B;
    vector-effect: non-scaling-stroke;
}
.dimension text {
    fill: #475569;
    text-anchor: middle;
}
.profile-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    font-size: .8rem;
    padding: 4px 0;
}
.legend-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    margin-right: 6px;
    vertical-align: middle;
}
.legend-cg { border: 2px solid #1D4ED8; }
.legend-mass {
    background: #64748B;
    border-radius: 1px;
    transform: rotate(45deg) scale(.8);
}
.legend-cp { border: 2px solid #DC2626; background: radial-gradient(#DC2626 30%, #fff 35%); }
.legend-motor { background: rgba(242, 107, 29, 0.5); border-radius: 2px; }
.kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
    padding: 8px 20px 16px;
    transition: opacity .2s;
}
.kpi {
    border: 1px solid var(--meteor-border, #E2E8F0);
    border-radius: 10px;
    padding: 10px 14px;
    border-left: 4px solid #CBD5E1;
}
.kpi--success { border-left-color: rgb(var(--v-theme-success)); }
.kpi--error { border-left-color: rgb(var(--v-theme-error)); }
.kpi--warning { border-left-color: rgb(var(--v-theme-warning)); }
.kpi__label {
    font-size: .75rem;
    color: #64748B;
}
.kpi__value {
    font-size: 1.35rem;
    font-weight: 700;
    line-height: 1.3;
}
.kpi__hint {
    font-size: .75rem;
    color: #64748B;
    min-height: 1em;
}
.mass-bar {
    display: flex;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
    background: #F1F5F9;
}
.mass-bar__part {
    height: 100%;
}
.mass-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 3px;
    margin-right: 8px;
    vertical-align: middle;
}
.mass--noseCone { background: #3651D4; }
.mass--bodyTube { background: #7C8FE6; }
.mass--fins { background: #0EA5E9; }
.mass--masses { background: #94A3B8; }
.mass--motorDry { background: #F59E0B; }
.mass--propellant { background: #F26B1D; }
/* values and percentages on one line ("12 %" must not wrap) */
.mass-table td.text-right {
    white-space: nowrap;
}
.mass-percent {
    width: 1%;
}
.mass-total td {
    font-weight: 600;
}
.mass-total--main td {
    font-size: 1rem;
    color: rgb(var(--v-theme-primary));
}
.stale {
    opacity: .55;
}
.form-section--active {
    color: rgb(var(--v-theme-accent));
}
.field-grid > .v-col {
    padding-top: 10px;
    padding-bottom: 10px;
}
.mass-row + .mass-row {
    border-top: 1px dashed var(--meteor-border);
}
.motor-card {
    margin-bottom: 4px;
    border: 1px solid var(--meteor-border, #E2E8F0);
    border-radius: 10px;
    padding: 12px 14px;
    background: rgba(242, 107, 29, 0.05);
}
.motor-figures {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 16px;
    margin-top: 10px;
    font-size: .85rem;
}
.motor-figures div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
}
.motor-figures span {
    color: #64748B;
}
.stability-gauge {
    position: relative;
    display: flex;
    height: 12px;
    border-radius: 6px;
    overflow: visible;
    margin: 44px 4px 0;
}
.gauge-zone { height: 100%; }
.gauge-unstable { width: 25%; background: rgba(229, 72, 77, .7); border-radius: 6px 0 0 6px; }
.gauge-stable { width: 50%; background: rgba(22, 163, 74, .7); }
.gauge-overstable { width: 25%; background: rgba(245, 158, 11, .7); border-radius: 0 6px 6px 0; }
.gauge-marker {
    position: absolute;
    top: -6px;
    width: 3px;
    height: 24px;
    background: #0F172A;
    transform: translateX(-50%);
}
.gauge-marker span {
    position: absolute;
    bottom: 26px;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    font-size: .75rem;
    font-weight: 600;
}
.gauge-marker--start span {
    left: 0;
    transform: none;
}
.gauge-marker--end span {
    left: auto;
    right: 0;
    transform: none;
}
.gauge-marker--burnout {
    background: #64748B;
}
.gauge-marker--burnout span {
    bottom: auto;
    top: 26px;
    color: #64748B;
}
.gauge-scale {
    display: flex;
    justify-content: space-between;
    font-size: .7rem;
    color: #94A3B8;
    margin: 36px 4px 0;
}
.comparison-table th {
    white-space: nowrap;
}
.comparison-table td {
    white-space: nowrap;
}
.comparison-label {
    min-width: 240px;
}
.comparison-input {
    width: calc(100% - 20px);
    padding: 2px 4px;
    border: 1px solid transparent;
    border-radius: 4px;
    font: inherit;
}
.comparison-input:hover,
.comparison-input:focus {
    border-color: var(--meteor-border, #CBD5E1);
    outline: none;
}
.comparison-current td {
    font-style: italic;
    color: #475569;
}
.comparison-swatch {
    display: inline-block;
    width: 22px;
    margin-right: 8px;
    border-top: 3px solid;
    vertical-align: middle;
}
.comparison-swatch--current {
    border-top-style: dashed;
}
.comparison-hovered td {
    background: rgba(var(--v-theme-primary), 0.08);
}
.comparison-table td.comparison-best {
    font-weight: 700;
    color: rgb(var(--v-theme-success));
}
/* empty state: a rocket on one side, a motor on the other */
.empty-choices {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 16px;
}
.empty-choice {
    border: 1px solid var(--meteor-border, #E2E8F0);
    border-radius: 12px;
    padding: 16px;
}
.empty-choice__title {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 600;
    margin-bottom: 12px;
}
.warning-list {
    margin: 0;
    padding-left: 18px;
}
.warning-list li + li {
    margin-top: 2px;
}
/* tabs of the page and pin button, at the bottom of the overview */
.view-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 0 16px 0 4px;
    border-top: 1px solid var(--meteor-border);
}
.pin-action {
    padding: 8px 0;
}
.comparison-empty {
    max-width: 640px;
    margin: 24px auto;
    padding: 36px 32px;
    text-align: center;
}
.comparison-steps {
    display: inline-flex;
    flex-direction: column;
    gap: 10px;
    text-align: left;
    list-style: none;
    padding: 0;
}
.comparison-steps li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
}
</style>
