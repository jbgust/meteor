<template>
    <v-container fluid align="center" class="auth-page">
        <v-row class="justify-center">
            <v-col sm="6" lg="3">
                <v-card>
                    <v-card-title>
                        <v-icon size="80" color="primary">mdi-rocket-launch</v-icon>
                        <h2>
                            {{ $t('auth.signinTitle') }}
                        </h2>
                    </v-card-title>
                    <v-card-text class="mt-5">
                        <v-alert
                            v-if="showError"
                            border="start"
                            type="error"
                            class="mb-5"
                        >
                            {{ authenticationFailedMessage }}
                        </v-alert>
                        <v-form
                            ref="form"
                            v-model="valid"
                        >
                            <v-text-field variant="outlined"
                                id="signinEmail"
                                v-model="email"
                                :label="$t('auth.email')"
                                :rules="emailRules"
                                required
                            ></v-text-field>
                            <v-text-field variant="outlined"
                                sty
                                id="signinPassword"
                                v-model="password"
                                :label="$t('auth.password')"
                                :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                                :type="showPassword ? 'text' : 'password'"
                                :rules="passwordRules"
                                @click:append-inner="showPassword = !showPassword"
                                required
                            ></v-text-field>
                            <v-btn width="100%"
                                   style="margin-top: 20px"
                                :disabled="!valid"
                                color="primary" variant="flat"
                                @click="signin"
                               :loading="loading"
                            >
                                {{ $t('common.signIn') }}
                            </v-btn>

                        </v-form>
                    </v-card-text>
                    <v-card-actions>
                        <router-link to="/signup">{{ $t('auth.createAccountLink') }}</router-link>
                        <v-spacer></v-spacer>
                        <router-link :to="'/lost-password'">{{ $t('auth.forgotPassword') }}</router-link>
                    </v-card-actions>
                </v-card>
            </v-col>
        </v-row>
    </v-container>
</template>

<script>
import Axios from 'axios'
import { emailRule, passwordRule } from '../../modules/formValidationRules.mjs'
import { mapActions } from 'vuex'

export default {
    name: 'SignIn',
    data: () => ({
        valid: true,
        email: null,
        password: null,
        showPassword: false,
        showError: false,
        emailRules: emailRule(),
        passwordRules: passwordRule(),
        loading: false,
        authenticationFailedMessage: null
    }),
    mounted() {
        window.addEventListener('keyup', this.keyEventCatcher)
    },
    methods: {
        keyEventCatcher(event) {
            if (event && event.keyCode === 13 && this.valid) {
                this.signin()
            }
        },
        signin() {
            if (this.$refs.form) {
                this.$refs.form.validate().then(() => {
                    const me = this
                    me.showError = false
                    me.loading = true
                    Axios.post('/auth/signin', {
                        username: this.email,
                        password: this.password
                    })
                        .then(function(response) {
                            me.saveToken(response.data)
                            me.$router.push({ path: '/motorDesign' })
                            me.loading = false
                        })
                        .catch((error) => {
                            me.password = ''
                            me.showError = true
                            me.loading = false
                            me.authenticationFailedMessage = me.$t('auth.authenticationFailed')
                            if (error.response?.status === 429) {
                                me.authenticationFailedMessage = me.$t('auth.tooManyRequests')
                            } else if (error.response?.data) {
                                me.authenticationFailedMessage = error.response.data
                            }
                            console.error(error)
                        })
                })
            }
        },
        ...mapActions('authentication', ['saveToken'])
    }
}
</script>

<style scoped>

</style>
