<template>
    <v-container fluid align="center" class="auth-page">
        <v-row class="justify-center">
            <v-col sm="6" lg="3">
                <v-alert
                    v-show="showMessage"
                    border="start"
                    :type="messageType"
                    class="mb-5"
                >
                    {{ message }}
                </v-alert>
                <v-card v-if="!emailSent">
                    <v-card-title>
                        <v-icon size="80" color="primary">mdi-rocket-launch</v-icon>
                        <h2>
                            {{ $t('auth.signupTitle') }}
                        </h2>
                    </v-card-title>
                    <v-card-text class="mt-5">
                        <v-form
                            ref="form"
                            v-model="valid"
                        >
                            <v-text-field variant="outlined"
                                id="signupEmail"
                                v-model="email"
                                :label="$t('auth.email')"
                                :rules="emailRules"
                                required
                            ></v-text-field>
                            <v-text-field variant="outlined"
                                id="signupPassword"
                                v-model="password"
                                :label="$t('auth.password')"
                                :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                                :type="showPassword ? 'text' : 'password'"
                                :rules="passwordRules"
                                @click:append-inner="showPassword = !showPassword"
                                required
                            ></v-text-field>
                            <v-text-field variant="outlined"
                                id="signupPasswordConfirm"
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
                                @click="signup"
                                :loading="loading"
                            >
                                {{ $t('auth.createAccount') }}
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
import { emailRule, passwordRule, requiredRule } from '../../modules/formValidationRules.mjs'
import { mapActions } from 'vuex'

export default {
    name: 'SignUp',
    data: () => ({
        valid: true,
        email: null,
        password: null,
        passwordConfirm: null,
        showPassword: false,
        showPassword2: false,
        messageType: 'info',
        message: '',
        showMessage: false,
        emailRules: emailRule(),
        passwordRules: passwordRule(),
        confirmPasswordRule: [ ],
        emailSent: false,
        loading: false
    }),
    methods: {
        confirmPasswordFunction(password) {
            return value => value === password || this.$t('auth.passwordMismatch')
        },
        signup() {
            if (this.password === this.passwordConfirm) {
                this.$refs.form.validate()
                    .then(() => {
                        this.loading = true
                        this.clearToken()
                        Axios.post('/auth/signup', {
                            email: this.email,
                            password: this.password
                        })
                            .then(() => {
                                this.message = this.$t('auth.activationSent')
                                this.messageType = 'success'
                                this.showMessage = true
                                this.emailSent = true
                                this.loading = false
                            })
                            .catch((error) => {
                                this.message = error.response?.status === 429 ? this.$t('auth.tooManyRequests') : error.response.data.message
                                this.messageType = 'error'
                                this.showMessage = true
                                this.loading = false
                                console.error(error)
                            })
                    })
            }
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
