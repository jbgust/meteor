<template>
    <v-app id="inspire">
        <v-app-bar color="navy" flat height="64" class="meteor-appbar">
            <christmas-decor v-if="isChristmasSeason"/>
            <v-app-bar-nav-icon class="hidden-md-and-up" @click.stop="drawer = !drawer">
            </v-app-bar-nav-icon>
            <router-link to="/home" class="brand" aria-label="Meteor home">
                <span class="brand-mark"><v-icon size="22">mdi-meteor</v-icon></span>
                <span class="brand-name">Meteor</span>
            </router-link>

            <nav class="main-nav hidden-sm-and-down">
                <v-btn variant="text" :to="'/motorDesign'">
                    <v-icon start id="btnMeteor">mdi-rocket-launch</v-icon>
                    Motor design
                </v-btn>
                <v-btn variant="text" :to="'/learn'" @click="hideBadgeFct1">
                    <v-icon start id="btnLearn">mdi-school-outline</v-icon>
                    Learn rocketry
                    <template v-slot:append v-if="highlightNewsFct1">
                        <v-badge color="accent" inline content="new"/>
                    </template>
                </v-btn>
                <v-btn variant="text" href="mailto:meteor@open-sky.fr?subject=METEOR">
                    <v-icon start id="contactMain">mdi-email-edit-outline</v-icon>
                    Contact
                </v-btn>
            </nav>

            <v-spacer></v-spacer>

            <div class="hidden-sm-and-down d-flex align-center ga-1 ml-2">
                <v-btn variant="text" :to="'/signin'" v-if="!isLogged">
                    <v-icon start id="btnSignIn">mdi-login</v-icon>
                    Sign in
                </v-btn>
                <v-btn variant="flat" color="accent" :to="'/signup'" v-if="!isLogged">
                    <v-icon start id="btnSignUp">mdi-account-plus</v-icon>
                    Sign up
                </v-btn>
                <v-btn variant="text" v-if="isLogged" @click="signOut">
                    <v-icon start id="btnSignOut">mdi-logout</v-icon>
                    Sign out
                </v-btn>
            </div>
            <meteor-news/>
        </v-app-bar>

        <v-navigation-drawer v-model="drawer" temporary width="290" class="meteor-drawer">
            <div class="drawer-header">
                <span class="brand-mark"><v-icon size="22">mdi-meteor</v-icon></span>
                <div>
                    <div class="brand-name">Meteor</div>
                    <div class="drawer-subtitle">Solid rocket motor design</div>
                </div>
            </div>
            <v-list nav density="comfortable" color="primary">
                <v-list-item :to="'/home'" prepend-icon="mdi-home-outline" title="Home"/>
                <v-list-item :to="'/motorDesign'" prepend-icon="mdi-rocket-launch" title="Motor design"/>
                <v-list-item :to="'/demo'" prepend-icon="mdi-play-circle-outline" title="Demo"/>
                <v-list-item :to="'/learn'" prepend-icon="mdi-school-outline" @click="hideBadgeFct1" title="Learn rocketry">
                    <template v-slot:append v-if="highlightNewsFct1">
                        <v-badge color="accent" inline content="new"/>
                    </template>
                </v-list-item>
                <v-list-item href="mailto:meteor@open-sky.fr?subject=METEOR" prepend-icon="mdi-email-edit-outline" title="Contact"/>
                <v-divider class="my-2"/>
                <v-list-item :to="'/signin'" v-if="!isLogged" prepend-icon="mdi-login" title="Sign in"/>
                <v-list-item :to="'/signup'" v-if="!isLogged" prepend-icon="mdi-account-plus" title="Sign up"/>
                <v-list-item v-if="isLogged" @click="signOut" prepend-icon="mdi-logout" title="Sign out"/>
            </v-list>
        </v-navigation-drawer>

        <v-main>
            <router-view></router-view>
            <footer class="meteor-footer">
                <div class="footer-inner">
                    <div class="footer-brand">
                        <v-icon size="18">mdi-meteor</v-icon>
                        <span>Meteor &middot; free solid rocket motor design, powered by
                            <a href="https://github.com/jbgust/jsrm" target="_blank">JSRM</a></span>
                    </div>
                    <a class="footer-link" href="https://github.com/jbgust/meteor" target="_blank">
                        <v-icon size="18">mdi-github</v-icon> Open source
                    </a>
                </div>
            </footer>
        </v-main>

        <v-dialog
            v-model="lostConnectDialog"
            max-width="360">
            <v-card>
                <v-card-title class="dialog-title">
                    Token expired
                </v-card-title>
                <v-card-text class="pt-5">
                    To continue using METEOR, please sign in.
                </v-card-text>
                <v-card-actions class="px-4 pb-4">
                    <v-spacer></v-spacer>
                    <v-btn
                        color="primary"
                        variant="flat"
                        @click="closeLostConnectionPopUp"
                    >
                        Sign in
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-app>
</template>

<script>
import MeteorNews from './components/news/meteor-news.vue'
import ChristmasDecor from './components/ChristmasDecor.vue'
import Axios from 'axios'
import { mapActions, mapGetters } from  'vuex'
export default {
    name: 'app',
    components: { MeteorNews, ChristmasDecor },
    created() {
        Axios.defaults.baseURL = import.meta.env.VITE_METEOR_BACKEND_BASE_URL
        this.loadToken()
        let me = this
        Axios.interceptors.response.use(function(response) {
            // Any status code that lie within the range of 2xx cause this function to trigger
            // Do something with response data
            return response
        }, function(error) {
            // Don't show lost connection dialog when calling auth endpoint
            if (error.response && error.response.status === 401 &&
                !(error.response.data && error.response.data.path && error.response.data.path.match(/\/auth\//))) {
                const isOnDemoPage = me.$router.currentRoute.value.path.includes('demo')
                me.lostConnectDialog = !isOnDemoPage
                me.clearToken()
            }
            return Promise.reject(error)
        })
    },
    data: () => ({
        drawer: false,
        group: null,
        lostConnectDialog: false,
        highlightNewsFct1 : !localStorage.getItem('newsFct1Shown')
    }),
    methods: {
        closeLostConnectionPopUp() {
            this.lostConnectDialog = false
            this.$router.push({ name: 'Signin' })
        },
        signOut() {
            this.clearToken()
            this.$router.push({ name: 'Home' }).catch(() => {})
        },
        hideBadgeFct1() {
            localStorage.setItem('newsFct1Shown', true)
            this.highlightNewsFct1 = false
        },
        ...mapActions('authentication', ['loadToken', 'clearToken'])
    },
    computed: {
        ...mapGetters('authentication', ['isLogged']),
        // Christmas decoration of the app bar, from December 1st to Epiphany (January 6th)
        isChristmasSeason() {
            const today = new Date()
            return today.getMonth() === 11 || (today.getMonth() === 0 && today.getDate() <= 6)
        }
    },
    watch: {
        group() {
            this.drawer = false
        }
    }
}
</script>

<style scoped>
    .meteor-appbar {
        background: linear-gradient(90deg, var(--meteor-navy) 0%, var(--meteor-navy-2) 100%) !important;
        border-bottom: 1px solid rgba(255, 255, 255, .06);
    }
    .meteor-appbar :deep(.v-toolbar__content) {
        padding: 0 12px;
    }
    /* bar content above the Christmas decoration */
    .meteor-appbar :deep(.v-toolbar__content) > :not(.xmas) {
        position: relative;
        z-index: 1;
    }
    .brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        color: #fff;
        text-decoration: none;
        margin: 0 8px 0 4px;
    }
    .brand-mark {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 10px;
        color: #fff;
        background: linear-gradient(135deg, var(--meteor-accent) 0%, var(--meteor-accent-2) 100%);
        box-shadow: 0 4px 14px rgba(242, 107, 29, .35);
        flex-shrink: 0;
    }
    .brand-name {
        font-family: var(--v-font-heading);
        font-weight: 700;
        font-size: 1.3rem;
        letter-spacing: -.01em;
    }
    .main-nav {
        display: flex;
        gap: 2px;
        margin-left: 20px;
    }
    .main-nav .v-btn {
        color: rgba(255, 255, 255, .78);
    }
    .main-nav .v-btn--active {
        color: #fff;
    }
    .main-nav .v-btn--active :deep(.v-btn__overlay) {
        opacity: .12;
    }
    .main-nav .v-btn--active::after {
        content: '';
        position: absolute;
        left: 14px;
        right: 14px;
        bottom: -12px;
        height: 3px;
        border-radius: 3px 3px 0 0;
        background: var(--meteor-accent);
    }
    .main-nav .v-btn {
        overflow: visible;
    }

    .drawer-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 20px 16px;
        color: #fff;
        background: linear-gradient(120deg, var(--meteor-navy) 0%, var(--meteor-navy-2) 100%);
    }
    .drawer-subtitle {
        font-size: .8rem;
        opacity: .7;
    }

    .meteor-footer {
        background: var(--meteor-navy);
        color: rgba(255, 255, 255, .7);
        font-size: .85rem;
    }
    .footer-inner {
        max-width: 1400px;
        margin: 0 auto;
        padding: 18px 20px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px 24px;
    }
    .footer-brand, .footer-link {
        display: inline-flex;
        align-items: center;
        gap: 8px;
    }
    .meteor-footer a {
        color: #fff;
    }
    .footer-link {
        text-decoration: none;
    }
</style>
