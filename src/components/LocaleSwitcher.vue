<template>
    <!-- Language choice: each language is shown in its own language -->
    <v-menu location="bottom end">
        <template v-slot:activator="{ props }">
            <v-btn v-bind="props" id="btnLocale" variant="text" class="locale-btn ml-3" :aria-label="$t('language.label')" prepend-icon="mdi-translate">
                {{ $i18n.locale.toUpperCase() }}
            </v-btn>
        </template>
        <v-list density="compact" color="primary" :aria-label="$t('language.label')">
            <v-list-item
                v-for="locale in locales"
                :key="locale.code"
                :id="`locale-${locale.code}`"
                :active="locale.code === $i18n.locale"
                :lang="locale.code"
                :title="locale.label"
                @click="select(locale.code)"/>
        </v-list>
    </v-menu>
</template>

<script>
import { SUPPORTED_LOCALES, setLocale } from '@/i18n/index.js'

export default {
    name: 'LocaleSwitcher',
    data() {
        return {
            locales: SUPPORTED_LOCALES
        }
    },
    methods: {
        select(code) {
            setLocale(code)
        }
    }
}
</script>

<style scoped>
.locale-btn {
    min-width: 0;
    padding: 0 8px;
    letter-spacing: .04em;
}
</style>
