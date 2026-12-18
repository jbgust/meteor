<template>
    <v-dialog v-model="open" max-width="620" scrollable>
        <v-card id="migrationDialog">
            <v-card-title class="dialog-title d-flex align-center ga-2">
                <v-icon>mdi-truck-fast-outline</v-icon>
                {{ $t('migration.title') }}
            </v-card-title>
            <v-card-text class="pt-5">
                <i18n-t scope="global" keypath="migration.text" tag="p" class="mb-4">
                    <template v-slot:link>
                        <a class="new-app-link" :href="appUrl" target="_blank" rel="noopener">{{ appHost }}</a>
                    </template>
                </i18n-t>
                <h3 class="text-subtitle-1 font-weight-bold mb-2">{{ $t('migration.procedureTitle') }}</h3>
                <ol class="migration-steps">
                    <li>
                        {{ $t('migration.step1') }}
                        <div class="mt-2">
                            <v-btn id="migrationDialogExportBtn" color="primary" variant="flat" size="small" prepend-icon="mdi-download"
                                   :loading="exporting" @click="$emit('export')">
                                {{ $t('userDataExport.action') }}
                            </v-btn>
                        </div>
                    </li>
                    <li>
                        <i18n-t scope="global" keypath="migration.step2" tag="span">
                            <template v-slot:link>
                                <a class="new-app-link" :href="backupUrl" target="_blank" rel="noopener">{{ backupUrl }}</a>
                            </template>
                        </i18n-t>
                    </li>
                    <li>{{ $t('migration.step3') }}</li>
                </ol>
            </v-card-text>
            <v-card-actions class="px-4 pb-4 flex-wrap">
                <v-checkbox id="migrationDialogHide" v-model="hideNextTime" :label="$t('migration.dontShowAgain')"
                            density="compact" hide-details/>
                <v-spacer></v-spacer>
                <v-btn id="migrationDialogClose" color="primary" variant="text" @click="close">
                    {{ $t('migration.close') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>
import { serverlessBackupUrl, serverlessHost, serverlessUrl } from '../modules/userDataExport.mjs'

// "do not show again": kept in the browser, the dialog does not come back at the next sign-in
export const MIGRATION_DIALOG_HIDDEN_KEY = 'migrationDialogHidden'
// already shown in this browser session: a reload or a new tab does not show it again, a sign-in does
export const MIGRATION_DIALOG_SHOWN_KEY = 'migrationDialogShown'

/**
 * Migration procedure to the serverless METEOR, shown to the user at each sign-in (and when the app opens
 * with a session already active) until "do not show again" is ticked.
 * Shown only when VITE_METEOR_SERVERLESS_URL gives the address of the new version.
 */
export default {
    name: 'migration-dialog',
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
    watch: {
        isLogged: {
            immediate: true,
            handler(logged) {
                if (!logged) {
                    // the next sign-in shows the dialog again
                    sessionStorage.removeItem(MIGRATION_DIALOG_SHOWN_KEY)
                    this.open = false
                } else if (this.appUrl
                    && localStorage.getItem(MIGRATION_DIALOG_HIDDEN_KEY) !== 'true'
                    && sessionStorage.getItem(MIGRATION_DIALOG_SHOWN_KEY) !== 'true') {
                    sessionStorage.setItem(MIGRATION_DIALOG_SHOWN_KEY, 'true')
                    this.open = true
                }
            }
        },
        open(isOpen) {
            // closed by a click outside or Escape: the choice of the checkbox applies too
            if (!isOpen) {
                this.saveChoice()
            }
        }
    },
    methods: {
        close() {
            this.open = false
        },
        saveChoice() {
            if (this.hideNextTime) {
                localStorage.setItem(MIGRATION_DIALOG_HIDDEN_KEY, 'true')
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
    .migration-steps {
        padding-left: 1.4em;
    }
    .migration-steps li {
        margin-bottom: 10px;
    }
</style>
