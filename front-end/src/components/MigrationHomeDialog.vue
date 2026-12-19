<template>
    <v-dialog v-model="open" max-width="620" scrollable>
        <v-card id="migrationHomeDialog">
            <v-card-title class="dialog-title d-flex align-center ga-2">
                <v-icon>mdi-truck-fast-outline</v-icon>
                {{ $t('migration.title') }}
            </v-card-title>
            <v-card-text class="pt-5">
                <i18n-t scope="global" keypath="migration.text" tag="p" class="mb-2">
                    <template v-slot:link>
                        <a id="migrationAppLink" class="new-app-link" :href="appUrl" target="_blank" rel="noopener">{{ appHost }}</a>
                    </template>
                </i18n-t>
                <p class="mb-4">{{ $t(isLogged ? 'migration.loggedHint' : 'migration.anonymousHint') }}</p>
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
            </v-card-text>
            <v-card-actions class="px-4 pb-4 flex-wrap">
                <v-checkbox id="migrationHomeDialogHide" v-model="hideNextTime" :label="$t('migration.dontShowAgain')"
                            density="compact" hide-details/>
                <v-spacer></v-spacer>
                <v-btn id="migrationHomeDialogClose" color="primary" variant="text" @click="open = false">
                    {{ $t('migration.close') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>
import { serverlessBackupUrl, serverlessHost, serverlessUrl } from '../modules/userDataExport.mjs'
import { MIGRATION_DIALOG_HIDDEN_KEY } from './MigrationDialog.vue'

// "do not show again": kept in the browser, the popup does not come back on the home page
export const MIGRATION_HOME_DIALOG_HIDDEN_KEY = 'migrationHomeDialogHidden'
// already shown in this browser session: a reload or a new visit of the home page does not show it again
export const MIGRATION_HOME_DIALOG_SHOWN_KEY = 'migrationHomeDialogShown'

/**
 * Popup of the home page: tells every visitor that METEOR moves to the serverless version, and the signed-in users
 * how to take their data there. Shown once per browser session until "do not show again" is ticked, and only
 * when VITE_METEOR_SERVERLESS_URL gives the address of the new version.
 * A signed-in user who still gets the migration procedure at sign-in (MigrationDialog) does not get it as well.
 */
export default {
    name: 'migration-home-dialog',
    props: {
        isLogged: { type: Boolean, required: true },
        exporting: { type: Boolean, default: false }
    },
    emits: ['export'],
    data: () => ({
        open: false,
        hideNextTime: false,
        appUrl: serverlessUrl(),
        appHost: serverlessHost(),
        backupUrl: serverlessBackupUrl()
    }),
    created() {
        const procedureShownAtSignIn = this.isLogged && localStorage.getItem(MIGRATION_DIALOG_HIDDEN_KEY) !== 'true'
        if (this.appUrl
            && !procedureShownAtSignIn
            && localStorage.getItem(MIGRATION_HOME_DIALOG_HIDDEN_KEY) !== 'true'
            && sessionStorage.getItem(MIGRATION_HOME_DIALOG_SHOWN_KEY) !== 'true') {
            sessionStorage.setItem(MIGRATION_HOME_DIALOG_SHOWN_KEY, 'true')
            this.open = true
        }
    },
    watch: {
        open(isOpen) {
            // closed by the button, a click outside or Escape: the choice of the checkbox applies
            if (!isOpen && this.hideNextTime) {
                localStorage.setItem(MIGRATION_HOME_DIALOG_HIDDEN_KEY, 'true')
            }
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
</style>
