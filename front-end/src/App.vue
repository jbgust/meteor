<template>
    <v-app id="inspire">
        <v-app-bar color="navy" flat height="64" class="meteor-appbar">
            <christmas-decor v-if="isChristmasSeason"/>
            <v-app-bar-nav-icon class="hidden-md-and-up" @click.stop="drawer = !drawer">
            </v-app-bar-nav-icon>
            <router-link to="/home" class="brand" :aria-label="$t('nav.homeAria')">
                <span class="brand-mark"><v-icon size="22">mdi-meteor</v-icon></span>
                <span class="brand-name">{{ isCiEnvironment ? 'Meteor CI' : 'Meteor' }}</span>
            </router-link>

            <nav class="main-nav hidden-sm-and-down">
                <v-btn variant="text" :to="'/motorDesign'" :title="$t('nav.motorDesign')">
                    <v-icon start id="btnMeteor" :icon="nozzleIcon"/>
                    <span class="nav-label">{{ $t('nav.motorDesign') }}</span>
                </v-btn>
                <v-btn variant="text" :to="'/rocketDesign'" :title="$t('nav.rocketDesign')" v-if="isBetaTester">
                    <v-icon start id="btnRocket">mdi-rocket-outline</v-icon>
                    <span class="nav-label">{{ $t('nav.rocketDesign') }}</span>
                </v-btn>
                <v-btn variant="text" :to="'/learn'" @click="hideBadgeFct1" :title="$t('nav.learn')">
                    <v-icon start id="btnLearn">mdi-school-outline</v-icon>
                    <span class="nav-label">{{ $t('nav.learn') }}</span>
                    <template v-slot:append v-if="highlightNewsFct1">
                        <v-badge color="accent" inline :content="$t('common.newBadge')"/>
                    </template>
                </v-btn>
                <v-btn variant="text" href="mailto:meteor@open-sky.fr?subject=METEOR" :title="$t('common.contact')">
                    <v-icon start id="contactMain">mdi-email-edit-outline</v-icon>
                    <span class="nav-label">{{ $t('common.contact') }}</span>
                </v-btn>
            </nav>

            <v-spacer></v-spacer>

            <div class="hidden-sm-and-down d-flex align-center ga-1 ml-2">
                <v-btn variant="text" :to="'/signin'" v-if="!isLogged">
                    <v-icon start id="btnSignIn">mdi-login</v-icon>
                    {{ $t('common.signIn') }}
                </v-btn>
                <v-btn variant="flat" color="accent" :to="'/signup'" v-if="!isLogged">
                    <v-icon start id="btnSignUp">mdi-account-plus</v-icon>
                    {{ $t('common.signUp') }}
                </v-btn>
                <v-btn variant="text" icon v-if="isLogged" id="btnExportUserData" :loading="exporting"
                       :title="$t('userDataExport.hint')" :aria-label="$t('userDataExport.action')" @click="exportUserData">
                    <v-icon>mdi-database-export-outline</v-icon>
                </v-btn>
                <v-btn variant="text" v-if="isLogged" @click="signOut">
                    <v-icon start id="btnSignOut">mdi-logout</v-icon>
                    {{ $t('common.signOut') }}
                </v-btn>
            </div>
            <locale-switcher/>
            <meteor-news/>
        </v-app-bar>
        <christmas-garland v-if="isChristmasSeason"/>

        <v-navigation-drawer v-model="drawer" temporary width="290" class="meteor-drawer">
            <div class="drawer-header">
                <span class="brand-mark"><v-icon size="22">mdi-meteor</v-icon></span>
                <div>
                    <div class="brand-name">Meteor</div>
                    <div class="drawer-subtitle">{{ $t('nav.subtitle') }}</div>
                </div>
            </div>
            <v-list nav density="comfortable" color="primary">
                <v-list-item :to="'/home'" prepend-icon="mdi-home-outline" :title="$t('nav.home')"/>
                <v-list-item :to="'/motorDesign'" :prepend-icon="nozzleIcon" :title="$t('nav.motorDesign')"/>
                <v-list-item :to="'/rocketDesign'" v-if="isBetaTester" prepend-icon="mdi-rocket-outline" :title="$t('nav.rocketDesign')"/>
                <v-list-item :to="'/demo'" prepend-icon="mdi-play-circle-outline" :title="$t('nav.demo')"/>
                <v-list-item :to="'/learn'" prepend-icon="mdi-school-outline" @click="hideBadgeFct1" :title="$t('nav.learn')">
                    <template v-slot:append v-if="highlightNewsFct1">
                        <v-badge color="accent" inline :content="$t('common.newBadge')"/>
                    </template>
                </v-list-item>
                <v-list-item href="mailto:meteor@open-sky.fr?subject=METEOR" prepend-icon="mdi-email-edit-outline" :title="$t('common.contact')"/>
                <v-divider class="my-2"/>
                <v-list-item :to="'/signin'" v-if="!isLogged" prepend-icon="mdi-login" :title="$t('common.signIn')"/>
                <v-list-item :to="'/signup'" v-if="!isLogged" prepend-icon="mdi-account-plus" :title="$t('common.signUp')"/>
                <v-list-item v-if="isLogged" @click="exportUserData" prepend-icon="mdi-database-export-outline" :title="$t('userDataExport.action')"/>
                <v-list-item :to="'/admin/migration'" v-if="isAdmin" prepend-icon="mdi-email-multiple-outline" :title="$t('nav.migrationMail')"/>
                <v-list-item v-if="isLogged" @click="signOut" prepend-icon="mdi-logout" :title="$t('common.signOut')"/>
            </v-list>
        </v-navigation-drawer>

        <v-main>
            <router-view></router-view>
            <footer class="meteor-footer">
                <div class="footer-inner">
                    <div class="footer-brand">
                        <v-icon size="18">mdi-meteor</v-icon>
                        <i18n-t scope="global" keypath="footer.tagline" tag="span">
                            <template v-slot:jsrm><a href="https://github.com/jbgust/jsrm" target="_blank">JSRM</a></template>
                        </i18n-t>
                    </div>
                    <a class="footer-link" href="https://github.com/jbgust/meteor" target="_blank">
                        <v-icon size="18">mdi-github</v-icon> {{ $t('footer.openSource') }}
                    </a>
                </div>
            </footer>
        </v-main>

        <v-snackbar v-model="exportMessage.show" :color="exportMessage.color" timeout="8000" location="top">
            {{ exportMessage.text }}
        </v-snackbar>

        <migration-home-dialog v-if="$route.name === 'Home'" :is-logged="isLogged" :exporting="exporting" @export="exportUserData"/>
        <migration-dialog :is-logged="isLogged" :exporting="exporting" @export="exportUserData"/>

        <v-dialog
            v-model="lostConnectDialog"
            max-width="360">
            <v-card>
                <v-card-title class="dialog-title">
                    {{ $t('session.expiredTitle') }}
                </v-card-title>
                <v-card-text class="pt-5">
                    {{ $t('session.expiredText') }}
                </v-card-text>
                <v-card-actions class="px-4 pb-4">
                    <v-spacer></v-spacer>
                    <v-btn
                        color="primary"
                        variant="flat"
                        @click="closeLostConnectionPopUp"
                    >
                        {{ $t('common.signIn') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-app>
</template>

<script>
import MeteorNews from './components/news/meteor-news.vue'
import ChristmasDecor from './components/ChristmasDecor.vue'
import ChristmasGarland from './components/ChristmasGarland.vue'
import LocaleSwitcher from './components/LocaleSwitcher.vue'
import MigrationHomeDialog from './components/MigrationHomeDialog.vue'
import MigrationDialog from './components/MigrationDialog.vue'
import { downloadUserDataExport } from './modules/userDataExport.mjs'
import Axios from 'axios'
import { mapActions, mapGetters } from  'vuex'
// Firing rocket motor seen from the side (no nozzle icon in Material Design Icons): chamber,
// conical de Laval nozzle (convergent, throat, divergent) and three Mach disks in the exhaust plume
const NOZZLE_ICON = 'svg:M1,7H7L9.5,10.8H10L14,7.5V16.5L10,13.2H9.5L7,17H1Z'
    + 'M15.3,12a1,3.2 0 1,0 2,0a1,3.2 0 1,0 -2,0Z'
    + 'M18.55,12a0.85,2.4 0 1,0 1.7,0a0.85,2.4 0 1,0 -1.7,0Z'
    + 'M21.6,12a0.7,1.6 0 1,0 1.4,0a0.7,1.6 0 1,0 -1.4,0Z'
export default {
    name: 'app',
    components: { MeteorNews, ChristmasDecor, ChristmasGarland, LocaleSwitcher, MigrationHomeDialog, MigrationDialog },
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
        nozzleIcon: NOZZLE_ICON,
        drawer: false,
        group: null,
        lostConnectDialog: false,
        exporting: false,
        exportMessage: { show: false, text: '', color: 'success' },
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
        async exportUserData() {
            this.exporting = true
            try {
                const result = await downloadUserDataExport()
                const skipped = (result.skipped || []).length
                if (skipped > 0) {
                    this.exportMessage = { show: true, text: this.$t('userDataExport.skipped', { value: skipped }), color: 'warning' }
                }
            } catch (error) {
                // a 401 opens the lost connection dialog (interceptor)
                if (!error.response || error.response.status !== 401) {
                    this.exportMessage = { show: true, text: this.$t('userDataExport.error'), color: 'error' }
                }
            } finally {
                this.exporting = false
            }
        },
        hideBadgeFct1() {
            localStorage.setItem('newsFct1Shown', true)
            this.highlightNewsFct1 = false
        },
        ...mapActions('authentication', ['loadToken', 'clearToken'])
    },
    computed: {
        ...mapGetters('authentication', ['isLogged', 'isBetaTester', 'isAdmin']),
        // CI build (npm run build -- --mode ci), to tell the CI environment apart from production
        isCiEnvironment() {
            return import.meta.env.MODE === 'ci'
        },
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
    /* between 960 and 1279px the navigation shows icons only: the labels do not fit in every language */
    @media (max-width: 1279px) {
        .main-nav .nav-label {
            display: none;
        }
        .main-nav :deep(.v-btn__prepend) {
            margin-inline-end: 0;
        }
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
