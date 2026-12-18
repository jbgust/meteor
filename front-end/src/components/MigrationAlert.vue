<template>
    <v-alert
        v-if="appUrl"
        id="migrationAlert"
        type="info"
        variant="tonal"
        class="migration-alert ma-3"
        icon="mdi-truck-fast-outline"
        :title="$t('migration.title')"
    >
        <i18n-t scope="global" keypath="migration.text" tag="p" class="mb-2">
            <template v-slot:link>
                <a id="migrationAppLink" class="new-app-link" :href="appUrl" target="_blank" rel="noopener">{{ appHost }}</a>
            </template>
        </i18n-t>
        <p class="mb-3">{{ $t(isLogged ? 'migration.loggedHint' : 'migration.anonymousHint') }}</p>
        <div class="d-flex flex-wrap ga-2">
            <v-btn v-if="isLogged" id="migrationExportBtn" color="primary" variant="flat" prepend-icon="mdi-download"
                   :loading="exporting" @click="$emit('export')">
                {{ $t('userDataExport.action') }}
            </v-btn>
            <v-btn v-if="isLogged" id="migrationImportBtn" variant="text" :href="backupUrl" target="_blank" rel="noopener" append-icon="mdi-open-in-new">
                {{ $t('migration.importIntoNewVersion') }}
            </v-btn>
            <v-btn v-else id="migrationOpenBtn" color="primary" variant="flat" :href="appUrl" target="_blank" rel="noopener" append-icon="mdi-open-in-new">
                {{ $t('migration.open') }}
            </v-btn>
        </div>
    </v-alert>
</template>

<script>
import { serverlessBackupUrl, serverlessHost, serverlessUrl } from '../modules/userDataExport.mjs'

/**
 * Tells every visitor of the home page that METEOR moves to the serverless version, and the signed-in users
 * how to take their data there. Shown only when VITE_METEOR_SERVERLESS_URL gives the address of the new version.
 */
export default {
    name: 'migration-alert',
    props: {
        isLogged: { type: Boolean, required: true },
        exporting: { type: Boolean, default: false }
    },
    emits: ['export'],
    data: () => ({
        appUrl: serverlessUrl(),
        appHost: serverlessHost(),
        backupUrl: serverlessBackupUrl()
    })
}
</script>

<style scoped>
    .new-app-link {
        color: rgb(var(--v-theme-error));
        font-weight: 600;
        word-break: break-all;
    }
    .migration-alert {
        max-width: 1200px;
        margin-inline: auto !important;
    }
</style>
