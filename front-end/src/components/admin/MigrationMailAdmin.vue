<template>
    <v-container class="admin-migration-mail">
        <h1 class="text-h5 mb-2">{{ $t('adminMigrationMail.title') }}</h1>
        <p class="mb-4">{{ $t('adminMigrationMail.intro') }}</p>

        <v-alert v-if="error" id="migrationMailError" type="error" variant="tonal" class="mb-4" closable @click:close="error = null">
            {{ error }}
        </v-alert>

        <v-card v-if="status" class="mb-4">
            <v-card-text>
                <div id="migrationMailProgress" class="mb-2">{{ $t('adminMigrationMail.progress', { value: sent, max: status.total }) }}</div>
                <v-progress-linear :model-value="progress" color="primary" height="10" rounded class="mb-2"/>
                <div id="migrationMailRemaining">{{ $t('adminMigrationMail.remaining', { value: status.remaining }) }}</div>
            </v-card-text>
        </v-card>

        <v-card class="mb-4">
            <v-card-title>{{ $t('adminMigrationMail.endDateTitle') }}</v-card-title>
            <v-card-text>
                <v-text-field id="migrationMailEndDate" v-model="endDate" type="date" :min="today"
                              :label="$t('adminMigrationMail.endDate')" :hint="$t('adminMigrationMail.endDateHint')"
                              :error-messages="endDate && !validEndDate ? $t('adminMigrationMail.endDatePast') : []"
                              persistent-hint density="comfortable" style="max-width: 260px"/>
            </v-card-text>
        </v-card>

        <v-alert v-if="!validEndDate" id="migrationMailEndDateMissing" type="info" variant="tonal" class="mb-4">
            {{ $t('adminMigrationMail.endDateMissing') }}
        </v-alert>

        <v-progress-linear v-if="loadingPreview" indeterminate color="primary" class="mb-4"/>

        <template v-if="status && mail">
            <v-card class="mb-4">
                <v-card-title>{{ $t('adminMigrationMail.batchTitle') }}</v-card-title>
                <v-card-text>
                    <v-alert v-if="status.remaining === 0" id="migrationMailDone" type="success" variant="tonal" class="mb-4">
                        {{ $t('adminMigrationMail.done') }}
                    </v-alert>
                    <v-alert v-if="lastBatch" id="migrationMailLastBatch" :type="lastBatch.failed || lastBatch.invalidAddress ? 'warning' : 'info'" variant="tonal" class="mb-4">
                        <div>{{ $t('adminMigrationMail.batchSent', { value: lastBatch.sent }) }}</div>
                        <div v-if="lastBatch.failed">{{ $t('adminMigrationMail.batchFailed', { value: lastBatch.failed }) }}</div>
                        <div v-if="lastBatch.invalidAddress">{{ $t('adminMigrationMail.batchInvalidAddress', { value: lastBatch.invalidAddress }) }}</div>
                    </v-alert>
                    <div class="d-flex flex-wrap align-center ga-4">
                        <v-text-field id="migrationMailBatchSize" v-model.number="batchSize" type="number" :min="1" :max="maxBatchSize"
                                      :label="$t('adminMigrationMail.batchSize')" :hint="$t('adminMigrationMail.batchHint', { max: maxBatchSize })"
                                      persistent-hint density="comfortable" style="max-width: 260px"/>
                        <v-btn id="migrationMailSendBatch" color="primary" prepend-icon="mdi-email-fast-outline"
                               :disabled="!validBatchSize || status.remaining === 0 || busy" :loading="sendingBatch" @click="confirmOpen = true">
                            {{ $t('adminMigrationMail.batchSend') }}
                        </v-btn>
                    </div>
                </v-card-text>
            </v-card>

            <v-card class="mb-4">
                <v-card-title>{{ $t('adminMigrationMail.testTitle') }}</v-card-title>
                <v-card-text>
                    <div class="d-flex flex-wrap align-center ga-4">
                        <v-text-field id="migrationMailTestReceiver" v-model="testReceiver" type="email"
                                      :label="$t('adminMigrationMail.testReceiver')" density="comfortable" hide-details style="max-width: 360px"/>
                        <v-btn id="migrationMailSendTest" variant="outlined" color="primary" prepend-icon="mdi-email-check-outline"
                               :disabled="!testReceiver.trim() || busy" :loading="sendingTest" @click="sendTest">
                            {{ $t('adminMigrationMail.testSend') }}
                        </v-btn>
                    </div>
                    <div v-if="testSentTo" id="migrationMailTestSent" class="mt-2 text-success">
                        {{ $t('adminMigrationMail.testSent', { name: testSentTo }) }}
                    </div>
                </v-card-text>
            </v-card>

            <v-card>
                <v-card-title>{{ $t('adminMigrationMail.preview') }}</v-card-title>
                <v-card-subtitle>{{ $t('adminMigrationMail.subject') }} : <span id="migrationMailSubject">{{ mail.subject }}</span></v-card-subtitle>
                <v-card-text>
                    <p class="text-caption mb-2">{{ $t('adminMigrationMail.previewHint') }}</p>
                    <!-- sandbox without allow-scripts: the HTML of the mail cannot run anything in the page -->
                    <iframe id="migrationMailPreview" class="mail-preview" sandbox="" :srcdoc="mail.html" :title="$t('adminMigrationMail.preview')"></iframe>
                </v-card-text>
            </v-card>
        </template>

        <v-dialog v-model="confirmOpen" max-width="480">
            <v-card id="migrationMailConfirm">
                <v-card-title>{{ $t('adminMigrationMail.confirmTitle') }}</v-card-title>
                <v-card-text>{{ $t('adminMigrationMail.confirmText', { value: nextBatchCount, name: formattedEndDate }) }}</v-card-text>
                <v-card-actions>
                    <v-spacer/>
                    <v-btn variant="text" @click="confirmOpen = false">{{ $t('adminMigrationMail.cancel') }}</v-btn>
                    <v-btn id="migrationMailConfirmSend" color="primary" variant="flat" @click="sendBatch">{{ $t('adminMigrationMail.confirm') }}</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-container>
</template>

<script>
import {
    getMigrationMailPreview,
    getMigrationMailStatus,
    isValidEndDate,
    sendMigrationMailBatch,
    sendMigrationMailTest
} from '../../modules/migrationMail.mjs'

// same bound as the server (MigrationMailService.MAX_BATCH_SIZE)
const MAX_BATCH_SIZE = 200
// the end of service date is kept in the browser: every batch is sent with the same date, even after a reload
export const END_DATE_STORAGE_KEY = 'migrationMailEndDate'

function localToday() {
    const now = new Date()
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

/**
 * Admin page: mass mailing announcing the migration to the serverless METEOR, with the transfer procedure and the
 * end of service date of METEOR entered here. The server remembers who received the mail, so each batch goes to the
 * next users and nobody receives it twice.
 */
export default {
    name: 'migration-mail-admin',
    data: () => ({
        status: null,
        mail: null,
        loadingPreview: false,
        error: null,
        endDate: localStorage.getItem(END_DATE_STORAGE_KEY) || '',
        today: localToday(),
        batchSize: 20,
        maxBatchSize: MAX_BATCH_SIZE,
        sendingBatch: false,
        lastBatch: null,
        confirmOpen: false,
        testReceiver: '',
        sendingTest: false,
        testSentTo: null
    }),
    computed: {
        sent() {
            return this.status.total - this.status.remaining
        },
        progress() {
            return this.status.total ? 100 * this.sent / this.status.total : 100
        },
        validEndDate() {
            return isValidEndDate(this.endDate)
        },
        formattedEndDate() {
            return this.validEndDate
                ? new Date(`${this.endDate}T12:00:00`).toLocaleDateString(this.$i18n.locale, { dateStyle: 'long' })
                : ''
        },
        validBatchSize() {
            return Number.isInteger(this.batchSize) && this.batchSize >= 1 && this.batchSize <= MAX_BATCH_SIZE
        },
        nextBatchCount() {
            return this.status ? Math.min(this.batchSize, this.status.remaining) : 0
        },
        busy() {
            return this.sendingBatch || this.sendingTest || this.loadingPreview
        }
    },
    watch: {
        endDate: {
            immediate: true,
            handler(endDate) {
                this.mail = null
                if (this.validEndDate) {
                    localStorage.setItem(END_DATE_STORAGE_KEY, endDate)
                    this.loadPreview()
                }
            }
        }
    },
    mounted() {
        this.loadStatus()
    },
    methods: {
        async loadStatus() {
            try {
                this.status = await getMigrationMailStatus()
            } catch {
                this.error = this.$t('adminMigrationMail.loadError')
            }
        },
        async loadPreview() {
            const endDate = this.endDate
            this.loadingPreview = true
            try {
                const mail = await getMigrationMailPreview(endDate)
                // the date may have changed while loading: keep only the preview of the current date
                if (endDate === this.endDate) {
                    this.mail = mail
                }
            } catch {
                this.error = this.$t('adminMigrationMail.loadError')
            } finally {
                this.loadingPreview = false
            }
        },
        async sendBatch() {
            this.confirmOpen = false
            this.sendingBatch = true
            this.error = null
            try {
                this.lastBatch = await sendMigrationMailBatch(this.batchSize, this.endDate)
                this.status = { ...this.status, remaining: this.lastBatch.remaining }
            } catch {
                this.error = this.$t('adminMigrationMail.sendError')
                // the server may have sent part of the batch: show the real progress
                await this.loadStatus()
            } finally {
                this.sendingBatch = false
            }
        },
        async sendTest() {
            this.sendingTest = true
            this.error = null
            this.testSentTo = null
            try {
                await sendMigrationMailTest(this.testReceiver, this.endDate)
                this.testSentTo = this.testReceiver.trim()
            } catch {
                this.error = this.$t('adminMigrationMail.sendError')
            } finally {
                this.sendingTest = false
            }
        }
    }
}
</script>

<style scoped>
    .admin-migration-mail {
        max-width: 960px;
    }
    .mail-preview {
        width: 100%;
        height: 720px;
        border: 1px solid rgba(0, 0, 0, .12);
        border-radius: 4px;
        background: white;
    }
</style>
