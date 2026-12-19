<template>
    <div class="meteor-page">
        <div class="backup-head">
            <div class="meteor-eyebrow">{{ $t('backup.eyebrow') }}</div>
            <h1>{{ $t('backup.title') }}</h1>
            <p>{{ $t('backup.subtitle') }}</p>
        </div>

        <div class="backup-grid">
            <v-card class="backup-card">
                <v-card-title class="pt-4">
                    <v-icon start>mdi-database-outline</v-icon>{{ $t('backup.storedTitle') }}
                </v-card-title>
                <v-card-text>
                    <p class="mb-2">{{ $t('backup.storedText') }}</p>
                    <p id="storagePersistence" class="mb-4">
                        <v-icon size="small" start :color="persisted ? 'success' : 'warning'">
                            {{ persisted ? 'mdi-shield-check-outline' : 'mdi-alert-outline' }}
                        </v-icon>{{ $t(persisted ? 'backup.persisted' : 'backup.notPersisted') }}
                    </p>
                    <div id="backupCounts" class="backup-counts">
                        <div><strong>{{ counts.motors }}</strong> {{ $t('backup.motors', counts.motors) }}</div>
                        <div><strong>{{ counts.propellants }}</strong> {{ $t('backup.propellants', counts.propellants) }}</div>
                        <div><strong>{{ counts.rockets }}</strong> {{ $t('backup.rockets', counts.rockets) }}</div>
                    </div>
                </v-card-text>
                <v-card-actions class="mt-auto px-4 pb-4">
                    <v-btn id="btnClearStorage" color="error" variant="text" :disabled="isEmpty" @click="confirmClear = true">
                        <v-icon start>mdi-delete-outline</v-icon>{{ $t('backup.clear') }}
                    </v-btn>
                </v-card-actions>
            </v-card>

            <v-card class="backup-card">
                <v-card-title class="pt-4">
                    <v-icon start>mdi-download</v-icon>{{ $t('backup.exportTitle') }}
                </v-card-title>
                <v-card-text>
                    <p class="mb-2">{{ $t('backup.exportText') }}</p>
                    <p id="lastExport">{{ lastExportText }}</p>
                </v-card-text>
                <v-card-actions class="mt-auto px-4 pb-4">
                    <v-btn id="btnExport" color="primary" variant="flat" :disabled="isEmpty" :loading="exporting" @click="exportData">
                        <v-icon start>mdi-download</v-icon>{{ $t('backup.export') }}
                    </v-btn>
                </v-card-actions>
            </v-card>

            <v-card class="backup-card">
                <v-card-title class="pt-4">
                    <v-icon start>mdi-upload</v-icon>{{ $t('backup.importTitle') }}
                </v-card-title>
                <v-card-text>{{ $t('backup.importText') }}</v-card-text>
                <v-card-actions class="mt-auto px-4 pb-4">
                    <input id="importFile" ref="fileInput" type="file" accept=".json,application/json" hidden @change="importFile">
                    <v-btn id="btnImport" color="accent" variant="flat" :loading="importing" @click="$refs.fileInput.click()">
                        <v-icon start>mdi-upload</v-icon>{{ $t('backup.import') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </div>

        <v-alert v-if="importResult" id="importResult" type="success" variant="tonal" class="mt-6" closable
                 @click:close="importResult = null">
            <div>{{ $t('backup.imported', importSummaryValues) }}</div>
            <div v-for="item in importResult.renamed" :key="item.type + item.from + item.to">
                {{ $t('backup.renamed', { type: $t(`backup.types.${item.type}`), from: item.from, to: item.to }) }}
            </div>
            <div v-if="importResult.missingPropellants.length > 0">
                {{ $t('backup.missingPropellants', { names: importResult.missingPropellants.join(', ') }) }}
            </div>
        </v-alert>
        <v-alert v-if="errorMessage" id="importError" type="error" variant="tonal" class="mt-6" closable
                 @click:close="errorMessage = null">
            {{ errorMessage }}
        </v-alert>

        <v-dialog v-model="confirmClear" max-width="420">
            <v-card>
                <v-card-title class="dialog-title">{{ $t('backup.clearTitle') }}</v-card-title>
                <v-card-text class="pt-5">{{ $t('backup.clearText') }}</v-card-text>
                <v-card-actions class="px-4 pb-4">
                    <v-spacer />
                    <v-btn variant="text" @click="confirmClear = false">{{ $t('common.cancel') }}</v-btn>
                    <v-btn id="btnConfirmClear" color="error" variant="flat" @click="clearData">{{ $t('backup.clear') }}</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>

<script>
import { countStoredItems, downloadBackup, ImportError, importBackup } from '@/modules/storage/backup.mjs'
import { isStoragePersisted, lastExportDate } from '@/modules/storage/backupReminder.mjs'
import { clearAll } from '@/modules/storage/localDatabase.mjs'
import { useMotorsStore } from '@/stores/motors.js'
import { useCustomPropellantsStore } from '@/stores/customPropellants.js'

export default {
    name: 'BackupPage',
    data: () => ({
        counts: { propellants: 0, motors: 0, rockets: 0 },
        exporting: false,
        importing: false,
        importResult: null,
        errorMessage: null,
        confirmClear: false,
        persisted: false,
        lastExport: null
    }),
    computed: {
        lastExportText() {
            return this.lastExport
                ? this.$t('backup.lastExport', { date: this.lastExport.toLocaleDateString(this.$i18n.locale) })
                : this.$t('backup.neverExported')
        },
        isEmpty() {
            return this.counts.propellants + this.counts.motors + this.counts.rockets === 0
        },
        importSummaryValues() {
            const { motors, propellants, rockets } = this.importResult
            return {
                motors: `${motors} ${this.$t('backup.motors', motors)}`,
                propellants: `${propellants} ${this.$t('backup.propellants', propellants)}`,
                rockets: `${rockets} ${this.$t('backup.rockets', rockets)}`
            }
        }
    },
    async mounted() {
        this.lastExport = lastExportDate()
        this.refresh()
        this.persisted = await isStoragePersisted()
    },
    methods: {
        async refresh() {
            try {
                this.counts = await countStoredItems()
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('backup.errors.storageUnavailable')
            }
        },
        async exportData() {
            this.exporting = true
            this.errorMessage = null
            try {
                await downloadBackup()
                this.lastExport = lastExportDate()
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('backup.errors.exportFailed')
            } finally {
                this.exporting = false
            }
        },
        async importFile(event) {
            const file = event.target.files[0]
            // the same file must be selectable again
            event.target.value = ''
            if (!file) {
                return
            }
            this.importing = true
            this.importResult = null
            this.errorMessage = null
            try {
                this.importResult = await importBackup(await file.text())
                this.reloadStores()
            } catch (error) {
                console.error(error)
                this.errorMessage = error instanceof ImportError
                    ? this.$t(`backup.errors.${error.code}`, { name: error.details.name ?? '', version: error.details.version ?? '' })
                    : this.$t('backup.errors.importFailed')
            } finally {
                this.importing = false
                this.refresh()
            }
        },
        async clearData() {
            this.confirmClear = false
            this.importResult = null
            try {
                await clearAll()
                this.reloadStores()
            } catch (error) {
                console.error(error)
                this.errorMessage = this.$t('backup.errors.storageUnavailable')
            }
            this.refresh()
        },
        reloadStores() {
            useMotorsStore().loadMotors()
            useCustomPropellantsStore().loadCustomPropellants()
        }
    }
}
</script>

<style scoped>
.backup-head {
    margin-bottom: 28px;
}
.backup-head h1 {
    font-size: clamp(1.8rem, 1.3rem + 1.8vw, 2.6rem);
    line-height: 1.15;
    color: #0F172A;
}
.backup-head p {
    margin-top: 8px;
    color: rgba(15, 23, 42, .65);
}
.backup-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
}
@media (max-width: 599px) {
    .backup-grid {
        grid-template-columns: 1fr;
    }
}
.backup-card {
    display: flex;
    flex-direction: column;
}
.backup-card :deep(.v-card-text) {
    line-height: 1.6;
    color: rgba(15, 23, 42, .75);
}
.backup-counts {
    display: flex;
    gap: 24px;
}
.backup-counts strong {
    font-size: 1.4rem;
    color: #0F172A;
}
</style>
