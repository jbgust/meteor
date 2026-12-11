<template>
    <v-container fluid align="center" class="auth-page">
        <v-row class="justify-center">
            <v-col sm="6" lg="3">
                <div class="pa-3">
                    <v-alert
                        v-if="showMessage"
                        border="start"
                        :type="messageType"
                        variant="tonal"
                    >
                        <p>{{ message }}</p>
                        <v-btn
                            v-if="messageType === 'success'"
                            color="primary" variant="flat"
                            @click="$router.push({ name: 'Signin' })"
                        >
                            {{ $t('common.signIn') }}
                        </v-btn>
                    </v-alert>
                </div>
                <v-btn
                    v-if="resentToken"
                    color="primary"
                    @click="resentActivationLink"
                >
                    {{ $t('auth.newLinkButton') }}
                </v-btn>

                <div class="pa-3" v-if="isResetPassword && !isActivationCompte()">
                    <v-card v-if="!successChange">
                        <v-card-text>
                            <v-form
                                ref="form"
                                v-model="valid"
                            >
                                <v-text-field variant="outlined"
                                    id="newPassword"
                                    v-model="password"
                                    :label="$t('auth.password')"
                                    :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                                    :type="showPassword ? 'text' : 'password'"
                                    :rules="passwordRules"
                                    @click:append-inner="showPassword = !showPassword"
                                    required
                                ></v-text-field>
                                <v-text-field variant="outlined"
                                    id="newPasswordConfirm"
                                    v-model="passwordConfirm"
                                    :label="$t('auth.confirmPassword')"
                                    :append-inner-icon="showPassword2 ? 'mdi-eye' : 'mdi-eye-off'"
                                    :type="showPassword2 ? 'text' : 'password'"
                                    :rules="confirmPasswordRule"
                                    @click:append-inner="showPassword2 = !showPassword2"
                                    required
                                ></v-text-field>
                                <v-btn
                                    width="100%"
                                    :disabled="!valid"
                                    color="primary" variant="flat"
                                    @click="resetPassword"
                                    :loading="loading"
                                >
                                    {{ $t('auth.changePassword') }}
                                </v-btn>
                            </v-form>
                        </v-card-text>
                    </v-card>
                </div>

            </v-col>
        </v-row>
    </v-container>

</template>

<script>
import Axios from 'axios'
import { passwordRule, requiredRule } from '../../modules/formValidationRules.mjs'
import { mapActions } from 'vuex'

export default {
    name: 'TokenValidator',
    data() {
        return {
            message: null,
            messageType: null,
            showMessage: false,
            resentToken: false,
            valid: false,
            password: null,
            passwordConfirm: null,
            showPassword: false,
            showPassword2: false,
            passwordRules: passwordRule(),
            confirmPasswordRule: [ ],
            successChange: false,
            loading: false
        }
    },
    mounted() {
        this.clearToken()
        if (this.isActivationCompte()) {
            this.validate()
        }
    },
    methods: {
        isActivationCompte() {
            return this.$route.query.tokenType === 'CREATION_COMPTE'
        },
        isResetPassword() {
            return this.$route.query.tokenType === 'RESET_PASSWORD' || true
        },
        validate() {
            const me = this
            Axios.post(`/auth/validate/${this.$route.query.token}`, {
                email: this.email
            })
                .then(() => {
                    me.message = me.$t('auth.accountValidated')
                    me.messageType = 'success'
                    me.showMessage = true
                })
                .catch((error) => {
                    if (error.response.status === 404) {
                        me.message = me.$t('auth.tokenNotFound')
                    } else {
                        me.message = error.response.data.message
                    }
                    me.messageType = 'error'
                    me.showMessage = true

                    if (this.activationLinkExpires(error)) {
                        me.resentToken = true
                    }
                })
        },
        resetPassword() {
            const me = this
            me.loading = true
            Axios.post(`/auth/reset-password/${this.$route.query.token}`, {
                password: me.password
            })
                .then(() => {
                    me.message = me.$t('auth.passwordChanged')
                    me.messageType = 'success'
                    me.showMessage = true
                    me.successChange = true
                    me.loading = false
                })
                .catch((error) => {
                    me.loading = false
                    if (error.response.status === 404) {
                        me.message = me.$t('auth.tokenNotFound')
                    } else {
                        me.message = error.response.data.message
                    }
                    me.messageType = 'error'
                    me.showMessage = true
                })
        },
        activationLinkExpires(error) {
            return this.isActivationCompte() &&
                error.response.data.message === 'Token has expired.'
        },
        resentActivationLink() {
            const me = this
            me.resentToken = false
            Axios.post(`/auth/resent-activation/${this.$route.query.token}`)
                .then(() => {
                    me.message = me.$t('auth.newLinkSent')
                    me.messageType = 'info'
                    me.showMessage = true
                })
                .catch(() => {
                    me.message = me.$t('auth.newLinkFailed')
                    me.messageType = 'error'
                    me.showMessage = true
                })
        },
        confirmPasswordFunction(password) {
            return value => value === password || this.$t('auth.passwordMismatch')
        },
        ...mapActions('authentication', ['clearToken'])
    },
    watch: {
        password(newValue) {
            this.confirmPasswordRule = [ requiredRule[0], this.confirmPasswordFunction(newValue) ]
        }
    }
}
</script>

<style scoped>

</style>
