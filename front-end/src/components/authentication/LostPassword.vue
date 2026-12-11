<template>
    <v-container fluid align="center" class="auth-page">
        <v-row class="justify-center">
            <v-col sm="6" lg="3">
                <v-card>
                    <v-card-title>
                        <v-icon size="80" color="primary">mdi-rocket-launch</v-icon>
                        <h2>
                            {{ $t('auth.resetTitle') }}
                        </h2>
                    </v-card-title>
                    <v-card-text>
                        <v-alert
                            v-if="showMessage"
                            border="start"
                            :type="messageType"
                            class="mb-5"
                        >
                            {{ message }}
                        </v-alert>
                        <v-form
                            ref="form"
                            v-model="valid"
                        >
                            <v-text-field variant="outlined"
                                id="emailResetPassword"
                                v-model="email"
                                :label="$t('auth.email')"
                                :rules="emailRules"
                                required
                            ></v-text-field>
                            <v-btn
                                width="100%"
                                :disabled="!valid"
                                color="primary" variant="flat"
                                @click="resetPassword"
                                :loading="loading"
                            >
                                {{ $t('common.reset') }}
                            </v-btn>
                        </v-form>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>
    </v-container>

</template>

<script>
import Axios from 'axios'
import { emailRule } from '../../modules/formValidationRules.mjs'

export default {
    name: 'LostPassword',
    data: () => ({
        valid: true,
        email: null,
        messageType: 'info',
        message: '',
        showMessage: false,
        emailRules: emailRule(),
        loading: false
    }),
    methods: {
        resetPassword() {
            if (this.password === this.passwordConfirm) {
                this.$refs.form.validate()
                    .then(() => {
                        const me = this
                        me.loading = true
                        Axios.post('/auth/reset-password', {
                            email: this.email
                        })
                            .then(() => {
                                me.message = me.$t('auth.resetSent')
                                me.messageType = 'info'
                                me.showMessage = true
                                me.loading = false
                            })
                            .catch((error) => {
                                me.message = error.response?.status === 429 ? me.$t('auth.tooManyRequests') : me.$t('auth.resetFailed')
                                me.messageType = 'error'
                                me.showMessage = true
                                me.loading = false
                                console.error(error)
                            })
                    })
            }
        }
    }
}
</script>

<style scoped>

</style>
