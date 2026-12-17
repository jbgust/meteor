<template>
    <v-alert
        v-if="visible"
        id="migrationAlert"
        type="info"
        variant="tonal"
        class="migration-alert ma-3"
        :title="$t('userDataExport.alertTitle')"
        closable
        :close-label="$t('userDataExport.later')"
        @click:close="dismiss"
    >
        <p class="mb-2">{{ $t('userDataExport.alertText') }}</p>
        <i18n-t scope="global" keypath="userDataExport.newVersionAddress" tag="p" class="mb-3">
            <template v-slot:link>
                <a id="migrationAppLink" class="new-app-link" :href="appUrl" target="_blank" rel="noopener">{{ appUrl }}</a>
            </template>
        </i18n-t>
        <div class="d-flex flex-wrap ga-2">
            <v-btn id="migrationExportBtn" color="primary" variant="flat" prepend-icon="mdi-download"
                   :loading="exporting" @click="$emit('export')">
                {{ $t('userDataExport.action') }}
            </v-btn>
            <v-btn id="migrationImportBtn" variant="text" :href="backupUrl" target="_blank" rel="noopener" append-icon="mdi-open-in-new">
                {{ $t('userDataExport.importIntoNewVersion') }}
            </v-btn>
        </div>
    </v-alert>
</template>

<script>
import { serverlessBackupUrl, serverlessUrl } from '../modules/userDataExport.mjs'

// closed for the browser session only: the alert comes back at the next visit, until the users have moved
const DISMISSED_KEY = 'migrationAlertDismissed'

/**
 * Tells the signed-in users that the serverless METEOR is coming and how to take their data there.
 * Shown only when VITE_METEOR_SERVERLESS_URL gives the address of the new version.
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
        backupUrl: serverlessBackupUrl(),
        dismissed: sessionStorage.getItem(DISMISSED_KEY) === 'true'
    }),
    computed: {
        visible() {
            return this.isLogged && !!this.backupUrl && !this.dismissed
        }
    },
    methods: {
        dismiss() {
            sessionStorage.setItem(DISMISSED_KEY, 'true')
            this.dismissed = true
        }
    }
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
