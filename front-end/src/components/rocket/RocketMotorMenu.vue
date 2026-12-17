<template>
    <!-- every source of a rocket motor in one menu -->
    <v-menu location="bottom start" max-width="420">
        <template #activator="{ props }">
            <v-btn :id="`btnMotorMenu${idSuffix}`" v-bind="{ ...props, ...$attrs }" color="accent" prepend-icon="mdi-fire" append-icon="mdi-menu-down" :loading="loading">
                {{ label || $t('rocket.motorMenu.change') }}
            </v-btn>
        </template>
        <v-list density="comfortable" class="motor-menu" lines="two">
            <v-list-item :id="`btnChooseMotor${idSuffix}`" prepend-icon="mdi-folder-star-outline" :title="$t('rocket.motorMenu.saved')"
                         :subtitle="$t('rocket.motorMenu.savedHint')" @click="$emit('saved')" />
            <v-list-item :id="`btnCommercialMotor${idSuffix}`" prepend-icon="mdi-store-search-outline" :title="$t('rocket.motorMenu.catalog')"
                         :subtitle="$t('rocket.motorMenu.catalogHint')" @click="$emit('catalog')" />
            <v-list-item :id="`btnImportEng${idSuffix}`" prepend-icon="mdi-file-upload-outline" :title="$t('rocket.motorMenu.eng')"
                         :subtitle="$t('rocket.motorMenu.engHint')" @click="$emit('eng')" />
            <v-list-item v-if="lastMotor" :id="`btnUseLastMotor${idSuffix}`" prepend-icon="mdi-history" :title="$t('rocket.motorMenu.last')"
                         :subtitle="lastMotor.description || '-'" @click="$emit('last')" />
            <v-divider class="my-1" />
            <v-list-item :id="`btnDesignMotor${idSuffix}`" prepend-icon="mdi-rocket-launch" to="/motorDesign"
                         :title="$t('rocket.motorMenu.design')" :subtitle="$t('rocket.motorMenu.designHint')" />
        </v-list>
    </v-menu>
</template>

<script>
export default {
    name: 'RocketMotorMenu',
    inheritAttrs: false,
    props: {
        // the empty state and the motor tab never show the menu at the same time, the suffix keeps the ids of the tests
        idSuffix: { type: String, default: '' },
        label: { type: String, default: null },
        // motor of the last computation of the motor design screen
        lastMotor: { type: Object, default: null },
        loading: { type: Boolean, default: false }
    },
    emits: ['saved', 'catalog', 'eng', 'last']
}
</script>

<style scoped>
.motor-menu :deep(.v-list-item-subtitle) {
    white-space: normal;
}
</style>
