<template>
    <v-col>
        <div class="form-section"><v-icon size="18">mdi-star-four-points-outline</v-icon> {{ $t('grain.section') }}</div>
        <v-row no-gutters>
            <v-select
                variant="outlined"
                v-model="modelValue.grainType"
                item-title="text"
                :items="grainTypes"
                :rules="requiredRules"
                :label="$t('grain.configuration')"
                @update:model-value="grainTypeChange"
            >
                <template v-slot:append>
                    <v-tooltip location="bottom">
                        <template v-slot:activator="{ props }">
                            <v-btn size="small" variant="text" density="compact" color="gray" icon="mdi-help" v-bind="props" @click="$refs.helpDialog.show()">
                            </v-btn>
                        </template>
                        <span>{{ $t('grain.howTo') }}</span>
                    </v-tooltip>
                </template>
            </v-select>
        </v-row>
        <v-row class="pl-1 pr-1 mt-2">
            <v-col lg="6" md="6" v-if="modelValue.grainType === hollowCode">

                <v-text-field id="coreDiameter" :label="$t('grain.coreDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.coreDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="outerDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.outerDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="segmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.segmentLength" :rules="numericGreater0Rules" step="0.01"/>
                <v-text-field id="numberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" v-model="modelValue.grainConfig.numberOfSegment" :rules="integerGreater0Rules" step="0.01" />
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === hollowCode">
                <v-select id="coreSurface" :label="$t('grain.coreSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.coreSurface" item-title="text"/>
                <v-select id="outerSurface" :label="$t('grain.outerSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.outerSurface" item-title="text"/>
                <v-select id="endsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.endsSurface" item-title="text"/>
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === finocylCode">
                <v-text-field id="finocylOuterDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.outerDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="finocylSegmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.segmentLength" :rules="numericGreater0Rules" step="0.01"/>
                <v-text-field id="finocylNumberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" v-model="modelValue.grainConfig.numberOfSegment" :rules="integerGreater0Rules" step="0.01" />
                <v-text-field id="finocylInnerDiameter" :label="$t('grain.core')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.innerDiameter" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === finocylCode">
                <v-text-field id="finocylFinWidth" :label="$t('grain.finWidth')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.finWidth" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="finocylFinDiameter" :label="$t('grain.finDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.finDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="finocylFinCount" :label="$t('grain.finCount')" variant="outlined" density="compact" v-model="modelValue.grainConfig.finCount" :rules="nbFinsRules" step="0.01" />
                <v-select id="finocylEndsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.endsSurface" item-title="text"/>
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === starGrain">
                <v-text-field id="starOuterDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.outerDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="starSegmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.segmentLength" :rules="numericGreater0Rules" step="0.01"/>
                <v-text-field id="starNumberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" v-model="modelValue.grainConfig.numberOfSegment" :rules="integerGreater0Rules" step="0.01" />
                <v-text-field id="starInnerDiameter" :label="$t('grain.innerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.innerDiameter" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === starGrain">
                <v-text-field id="starPointDiameter" :label="$t('grain.starDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.pointDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="starPointCount" :label="$t('grain.branches')" variant="outlined" density="compact" v-model="modelValue.grainConfig.pointCount" :rules="nbBranchesRules" step="0.01" />
                <v-select id="starEndsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.endsSurface" item-title="text"/>
            </v-col>
            <v-col lg="12" md="12" v-if="modelValue.grainType === endBurnerGrain">
                <v-text-field id="endBurnerOuterDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.outerDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="endBurnerSegmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.segmentLength" :rules="numericGreater0Rules" step="0.01"/>
                <v-text-field id="endBurnerHoleDiameter" :label="$t('grain.holeDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.holeDiameter" :rules="numericGreaterOrEquals0Rules" step="0.01" />
                <v-text-field id="endBurnerHoleDepth" :label="$t('grain.holeDepth')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.holeDepth" :rules="numericGreaterOrEquals0Rules" step="0.01" />
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === moonBurner">
                <v-text-field id="moonBurnerOuterDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.outerDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="moonBurnerCoreDiameter" :label="$t('grain.core')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.coreDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="moonBurnerCoreOffset" :label="$t('grain.coreOffset')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.coreOffset" :rules="numericGreaterOrEqualsThan0Rules" step="0.01" />
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === moonBurner">
                <v-text-field id="moonBurnerSegmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.segmentLength" :rules="numericGreater0Rules" step="0.01"/>
                <v-text-field id="moonBurnerNumberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" v-model="modelValue.grainConfig.numberOfSegment" :rules="integerGreater0Rules" step="0.01" />
                <v-select id="moonBurnerEndsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.endsSurface" item-title="text"/>
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === cSlot">
                <v-text-field id="cSlotOuterDiameter" :label="$t('grain.outerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.outerDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="cSlotCoreDiameter" :label="$t('grain.core')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.coreDiameter" :rules="numericGreaterOrEqualsThan0Rules" step="0.01" />
                <v-text-field id="cSlotSlotWidth" :label="$t('grain.slotWidth')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.slotWidth" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="cSlotSlotDepth" :label="$t('grain.slotDepth')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.slotDepth" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === cSlot">
                <v-text-field id="cSlotSlotOffset" :label="$t('grain.slotOffset')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.slotOffset" :rules="numericGreaterOrEqualsThan0Rules" step="0.01" />
                <v-text-field id="cSlotSegmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.segmentLength" :rules="numericGreater0Rules" step="0.01"/>
                <v-text-field id="cSlotNumberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" v-model="modelValue.grainConfig.numberOfSegment" :rules="integerGreater0Rules" step="0.01" />
                <v-select id="cSlotEndsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.endsSurface" item-title="text"/>
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === rodTube">
                <v-text-field id="rodTubeRodDiameter" :label="$t('grain.rodDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.rodDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="rodTubeTubeOuterDiameter" :label="$t('grain.tubeOuterDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.tubeOuterDiameter" :rules="numericGreater0Rules" step="0.01" />
                <v-text-field id="rodTubeTubeInnerDiameter" :label="$t('grain.tubeInnerDiameter')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.tubeInnerDiameter" :rules="numericGreater0Rules" step="0.01" />
            </v-col>
            <v-col lg="6" md="6" v-if="modelValue.grainType === rodTube">
                <v-text-field id="rodTubeSegmentLength" :label="$t('grain.segmentLength')" :suffix="units.lengthUnit" variant="outlined" density="compact" v-model="modelValue.grainConfig.segmentLength" :rules="numericGreater0Rules" step="0.01"/>
                <v-text-field id="rodTubeNumberOfSegment" :label="$t('grain.numberOfSegments')" variant="outlined" density="compact" v-model="modelValue.grainConfig.numberOfSegment" :rules="integerGreater0Rules" step="0.01" />
                <v-select id="rodTubeEndsSurface" :label="$t('grain.endsSurface')" :items="grainSurfaces" :rules="requiredRules" variant="outlined" density="compact" v-model="modelValue.grainConfig.endsSurface" item-title="text"/>
            </v-col>
        </v-row>
        <help-dialog ref="helpDialog"></help-dialog>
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
    emits: ['grainConfigChange'],
    components: { HelpDialog },
    props: {
        modelValue: Object,
        units: Object
    },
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
            return [C_SLOT, END_BURNER, FINOCYL, HOLLOW, MOON_BURNER, ROD_TUBE]
                .map(value => ({ value, text: this.$t(`grain.types.${value}`) }))
                .sort((a, b) => a.text.localeCompare(b.text, this.$i18n.locale))
                .concat({ value: STAR, text: this.$t('grain.types.starUnavailable'), disabled: !localStorage.getItem('starEnabled') })
        }
    },
    methods: {
        grainTypeChange() {
            if (this.modelValue.grainType === HOLLOW) {
                // fix pour le bug qui ne rafraichi pas les inputs au changement de type de grain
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
