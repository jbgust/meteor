<template>
    <v-col>
        <div class="form-section"><v-icon size="18">mdi-star-four-points-outline</v-icon> {{ $t('grain.section') }}</div>
        <v-row no-gutters>
            <v-select
                v-model="modelValue.grainType"
                variant="outlined"
                item-title="text"
                :items="grainTypes"
                :rules="requiredRules"
                :label="$t('grain.configuration')"
                @update:model-value="grainTypeChange"
            >
                <template #append>
                    <v-tooltip location="bottom">
                        <template #activator="{ props }">
                            <v-btn size="small" variant="text" density="compact" color="gray" icon="mdi-help" v-bind="props" @click="$refs.helpDialog.show()" />
                        </template>
                        <span>{{ $t('grain.howTo') }}</span>
                    </v-tooltip>
                </template>
            </v-select>
        </v-row>
        <v-row class="pl-1 pr-1 mt-2">
            <v-col v-if="modelValue.grainType === hollowCode" lg="6" md="6">

                <v-text-field id="coreDiameter" v-model="modelValue.grainConfig.coreDiameter" :label="$t('grain.coreDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="outerDiameter" v-model="modelValue.grainConfig.outerDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="segmentLength" v-model="modelValue.grainConfig.segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="numberOfSegment" v-model="modelValue.grainConfig.numberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" :rules="integerGreater0Rules" step="0.01" />
            </v-col>
            <v-col v-if="modelValue.grainType === hollowCode" lg="6" md="6">
                <v-select id="coreSurface" v-model="modelValue.grainConfig.coreSurface" :label="$t('grain.coreSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
                <v-select id="outerSurface" v-model="modelValue.grainConfig.outerSurface" :label="$t('grain.outerSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
                <v-select id="endsSurface" v-model="modelValue.grainConfig.endsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
            </v-col>
            <v-col v-if="modelValue.grainType === finocylCode" lg="6" md="6">
                <v-text-field id="finocylOuterDiameter" v-model="modelValue.grainConfig.outerDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="finocylSegmentLength" v-model="modelValue.grainConfig.segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="finocylNumberOfSegment" v-model="modelValue.grainConfig.numberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" :rules="integerGreater0Rules" step="0.01" />
                <v-text-field id="finocylInnerDiameter" v-model="modelValue.grainConfig.innerDiameter" :label="$t('grain.core')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col v-if="modelValue.grainType === finocylCode" lg="6" md="6">
                <v-text-field id="finocylFinWidth" v-model="modelValue.grainConfig.finWidth" :label="$t('grain.finWidth')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="finocylFinDiameter" v-model="modelValue.grainConfig.finDiameter" :label="$t('grain.finDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="finocylFinCount" v-model="modelValue.grainConfig.finCount" :label="$t('grain.finCount')" variant="outlined" density="compact" :rules="nbFinsRules" step="0.01" />
                <v-select id="finocylEndsSurface" v-model="modelValue.grainConfig.endsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
            </v-col>
            <v-col v-if="modelValue.grainType === starGrain" lg="6" md="6">
                <v-text-field id="starOuterDiameter" v-model="modelValue.grainConfig.outerDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="starSegmentLength" v-model="modelValue.grainConfig.segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="starNumberOfSegment" v-model="modelValue.grainConfig.numberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" :rules="integerGreater0Rules" step="0.01" />
                <v-text-field id="starInnerDiameter" v-model="modelValue.grainConfig.innerDiameter" :label="$t('grain.innerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col v-if="modelValue.grainType === starGrain" lg="6" md="6">
                <v-text-field id="starPointDiameter" v-model="modelValue.grainConfig.pointDiameter" :label="$t('grain.starDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="starPointCount" v-model="modelValue.grainConfig.pointCount" :label="$t('grain.branches')" variant="outlined" density="compact" :rules="nbBranchesRules" step="0.01" />
                <v-select id="starEndsSurface" v-model="modelValue.grainConfig.endsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
            </v-col>
            <v-col v-if="modelValue.grainType === endBurnerGrain" lg="12" md="12">
                <v-text-field id="endBurnerOuterDiameter" v-model="modelValue.grainConfig.outerDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="endBurnerSegmentLength" v-model="modelValue.grainConfig.segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="endBurnerHoleDiameter" v-model="modelValue.grainConfig.holeDiameter" :label="$t('grain.holeDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreaterOrEquals0Rules" step="0.01" />
                <v-text-field id="endBurnerHoleDepth" v-model="modelValue.grainConfig.holeDepth" :label="$t('grain.holeDepth')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreaterOrEquals0Rules" step="0.01" />
            </v-col>
            <v-col v-if="modelValue.grainType === moonBurner" lg="6" md="6">
                <v-text-field id="moonBurnerOuterDiameter" v-model="modelValue.grainConfig.outerDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="moonBurnerCoreDiameter" v-model="modelValue.grainConfig.coreDiameter" :label="$t('grain.core')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="moonBurnerCoreOffset" v-model="modelValue.grainConfig.coreOffset" :label="$t('grain.coreOffset')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreaterOrEqualsThan0Rules" step="0.01" />
            </v-col>
            <v-col v-if="modelValue.grainType === moonBurner" lg="6" md="6">
                <v-text-field id="moonBurnerSegmentLength" v-model="modelValue.grainConfig.segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="moonBurnerNumberOfSegment" v-model="modelValue.grainConfig.numberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" :rules="integerGreater0Rules" step="0.01" />
                <v-select id="moonBurnerEndsSurface" v-model="modelValue.grainConfig.endsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
            </v-col>
            <v-col v-if="modelValue.grainType === cSlot" lg="6" md="6">
                <v-text-field id="cSlotOuterDiameter" v-model="modelValue.grainConfig.outerDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="cSlotCoreDiameter" v-model="modelValue.grainConfig.coreDiameter" :label="$t('grain.core')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreaterOrEqualsThan0Rules" step="0.01" />
                <v-text-field id="cSlotSlotWidth" v-model="modelValue.grainConfig.slotWidth" :label="$t('grain.slotWidth')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="cSlotSlotDepth" v-model="modelValue.grainConfig.slotDepth" :label="$t('grain.slotDepth')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col v-if="modelValue.grainType === cSlot" lg="6" md="6">
                <v-text-field id="cSlotSlotOffset" v-model="modelValue.grainConfig.slotOffset" :label="$t('grain.slotOffset')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreaterOrEqualsThan0Rules" step="0.01" />
                <v-text-field id="cSlotSegmentLength" v-model="modelValue.grainConfig.segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="cSlotNumberOfSegment" v-model="modelValue.grainConfig.numberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" :rules="integerGreater0Rules" step="0.01" />
                <v-select id="cSlotEndsSurface" v-model="modelValue.grainConfig.endsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
            </v-col>
            <v-col v-if="modelValue.grainType === rodTube" lg="6" md="6">
                <v-text-field id="rodTubeRodDiameter" v-model="modelValue.grainConfig.rodDiameter" :label="$t('grain.rodDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="rodTubeTubeOuterDiameter" v-model="modelValue.grainConfig.tubeOuterDiameter" :label="$t('grain.tubeOuterDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="rodTubeTubeInnerDiameter" v-model="modelValue.grainConfig.tubeInnerDiameter" :label="$t('grain.tubeInnerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col v-if="modelValue.grainType === rodTube" lg="6" md="6">
                <v-text-field id="rodTubeSegmentLength" v-model="modelValue.grainConfig.segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="rodTubeNumberOfSegment" v-model="modelValue.grainConfig.numberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" :rules="integerGreater0Rules" step="0.01" />
                <v-select id="rodTubeEndsSurface" v-model="modelValue.grainConfig.endsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" item-title="text" />
            </v-col>
        </v-row>
        <help-dialog ref="helpDialog" />
    </v-col>
</template>

<script>
import {
    greaterThanRule,
    integerGreaterThanRule,
    requiredRule,
    rangeRule,
    greaterOrEqualsThanRule
} from '../../modules/formValidationRules.mjs'
import {
    C_SLOT,
    END_BURNER,
    EXPOSED,
    FINOCYL,
    HOLLOW,
    INHIBITED,
    MOON_BURNER, ROD_TUBE,
    STAR
} from '../../modules/grainsConstants.mjs'
import HelpDialog from './HelpDialog.vue'

export default {
    name: 'GrainConfigurator',
    components: { HelpDialog },
    props: {
        modelValue: { type: Object, required: true },
        units: { type: Object, required: true }
    },
    emits: ['grainConfigChange'],
    data() {
        return {
            numericGreater0Rules: greaterThanRule(0),
            integerGreater0Rules: integerGreaterThanRule(0),
            numericGreaterOrEquals0Rules: greaterOrEqualsThanRule(0),
            nbFinsRules: rangeRule(1, 10),
            nbBranchesRules: rangeRule(1, 9),
            numericGreaterOrEqualsThan0Rules: greaterOrEqualsThanRule(0),
            requiredRules: requiredRule,
            hollowCode: HOLLOW,
            finocylCode: FINOCYL,
            starGrain: STAR,
            moonBurner: MOON_BURNER,
            cSlot: C_SLOT,
            rodTube: ROD_TUBE,
            endBurnerGrain: END_BURNER,
            selectedGrain: null
        }
    },
    computed: {
        grainSurfaces() {
            return [
                { text: this.$t('grain.surfaces.exposed'), value: EXPOSED },
                { text: this.$t('grain.surfaces.inhibited'), value: INHIBITED }
            ]
        },
        grainTypes() {
            return [C_SLOT, END_BURNER, FINOCYL, HOLLOW, MOON_BURNER, ROD_TUBE, STAR]
                .map(value => ({ value, text: this.$t(`grain.types.${value}`) }))
                .sort((a, b) => a.text.localeCompare(b.text, this.$i18n.locale))
        }
    },
    methods: {
        grainTypeChange() {
            if (this.modelValue.grainType === HOLLOW) {
                // fix for the bug that doesn't refresh the inputs when the grain type changes
                this.modelValue.grainConfig = {
                    coreDiameter: null,
                    outerDiameter: null,
                    segmentLength: null,
                    numberOfSegment: null,
                    coreSurface: null,
                    endsSurface: null,
                    outerSurface: null
                }
            } else {
                this.modelValue.grainConfig = {}
            }
            this.$emit('grainConfigChange')
        }
    }
}
</script>
