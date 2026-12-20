<template>
    <v-app id="inspire">
        <v-app-bar color="navy" flat height="64" class="meteor-appbar">
            <christmas-decor v-if="season === 'christmas'" />
            <season-decor v-else-if="season" :season="season" />
            <v-app-bar-nav-icon class="hidden-md-and-up" @click.stop="drawer = !drawer" />
            <router-link to="/home" class="brand" :aria-label="$t('nav.homeAria')">
                <span class="brand-mark"><v-icon size="22">mdi-meteor</v-icon></span>
                <span class="brand-name">{{ appName }}</span>
            </router-link>

            <nav class="main-nav hidden-sm-and-down">
                <v-btn variant="text" :to="'/motorDesign'" :title="$t('nav.motorDesign')">
                    <v-icon id="btnMeteor" start :icon="nozzleIcon" />
                    <span class="nav-label">{{ $t('nav.motorDesign') }}</span>
                </v-btn>
                <v-btn variant="text" :to="'/rocketDesign'" :title="$t('nav.rocketDesign')">
                    <v-icon id="btnRocket" start>mdi-rocket-outline</v-icon>
                    <span class="nav-label">{{ $t('nav.rocketDesign') }}</span>
                </v-btn>
                <v-btn variant="text" :to="'/backup'" :title="$t('nav.backup')">
                    <v-icon id="btnBackup" start>mdi-content-save-outline</v-icon>
                    <span class="nav-label">{{ $t('nav.backup') }}</span>
                </v-btn>
                <v-btn variant="text" :to="'/learn'" :title="$t('nav.learn')" @click="hideBadgeFct1">
                    <v-icon id="btnLearn" start>mdi-school-outline</v-icon>
                    <span class="nav-label">{{ $t('nav.learn') }}</span>
                    <template v-if="highlightNewsFct1" #append>
                        <v-badge color="accent" inline :content="$t('common.newBadge')" />
                    </template>
                </v-btn>
                <v-btn variant="text" href="mailto:meteor@open-sky.fr?subject=METEOR" :title="$t('common.contact')">
                    <v-icon id="contactMain" start>mdi-email-edit-outline</v-icon>
                    <span class="nav-label">{{ $t('common.contact') }}</span>
                </v-btn>
            </nav>

            <v-spacer />

            <locale-switcher />
            <meteor-news />
            <!-- while the next page loads (its code is downloaded on its first visit) -->
            <v-progress-linear id="routeLoading" :active="routeLoading" indeterminate absolute location="bottom"
                               color="amber-darken-1" height="3" />
        </v-app-bar>
        <christmas-garland v-if="season === 'christmas'" />
        <season-garland v-else-if="season && hasGarland(season)" :season="season" />

        <v-navigation-drawer v-model="drawer" temporary width="290" class="meteor-drawer">
            <div class="drawer-header">
                <span class="brand-mark"><v-icon size="22">mdi-meteor</v-icon></span>
                <div>
                    <div class="brand-name">Meteor</div>
                    <div class="drawer-subtitle">{{ $t('nav.subtitle') }}</div>
                </div>
            </div>
            <v-list nav density="comfortable" color="primary">
                <v-list-item :to="'/home'" prepend-icon="mdi-home-outline" :title="$t('nav.home')" />
                <v-list-item :to="'/motorDesign'" :prepend-icon="nozzleIcon" :title="$t('nav.motorDesign')" />
                <v-list-item :to="'/rocketDesign'" prepend-icon="mdi-rocket-outline" :title="$t('nav.rocketDesign')" />
                <v-list-item :to="'/demo'" prepend-icon="mdi-play-circle-outline" :title="$t('nav.demo')" />
                <v-list-item :to="'/backup'" prepend-icon="mdi-content-save-outline" :title="$t('nav.backup')" />
                <v-list-item :to="'/learn'" prepend-icon="mdi-school-outline" :title="$t('nav.learn')" @click="hideBadgeFct1">
                    <template v-if="highlightNewsFct1" #append>
                        <v-badge color="accent" inline :content="$t('common.newBadge')" />
                    </template>
                </v-list-item>
                <v-list-item href="mailto:meteor@open-sky.fr?subject=METEOR" prepend-icon="mdi-email-edit-outline" :title="$t('common.contact')" />
            </v-list>
        </v-navigation-drawer>

        <v-main>
            <router-view />
            <footer class="meteor-footer">
                <div class="footer-inner">
                    <div class="footer-brand">
                        <v-icon size="18">mdi-meteor</v-icon>
                        <span>{{ $t('footer.tagline') }}</span>
                    </div>
                    <a class="footer-link" href="https://github.com/jbgust/meteor" target="_blank">
                        <v-icon size="18">mdi-github</v-icon> {{ $t('footer.openSource') }}
                    </a>
                </div>
            </footer>
        </v-main>

        <v-snackbar id="backupReminder" v-model="showBackupReminder" :timeout="-1" location="bottom" multi-line>
            <v-icon start color="warning">mdi-content-save-alert-outline</v-icon>{{ $t('backup.reminder') }}
            <template #actions>
                <v-btn id="btnReminderLater" variant="text" @click="snoozeReminder">{{ $t('backup.later') }}</v-btn>
                <v-btn id="btnReminderExport" color="accent" variant="flat" :loading="exporting" @click="exportFromReminder">
                    {{ $t('backup.export') }}
                </v-btn>
            </template>
        </v-snackbar>

    </v-app>
</template>

<script>
import MeteorNews from './components/news/meteor-news.vue'
import ChristmasDecor from './components/ChristmasDecor.vue'
import ChristmasGarland from './components/ChristmasGarland.vue'
import SeasonDecor from './components/SeasonDecor.vue'
import SeasonGarland from './components/SeasonGarland.vue'
import LocaleSwitcher from './components/LocaleSwitcher.vue'
import { brandName } from './modules/brandName.mjs'
import { currentSeason } from './modules/seasons.mjs'
import { hasGarland } from './modules/seasonThemes.mjs'
import { downloadBackup } from './modules/storage/backup.mjs'
import { needsBackupReminder, snoozeBackupReminder } from './modules/storage/backupReminder.mjs'
// Firing rocket motor seen from the side (no nozzle icon in Material Design Icons): chamber,
// conical de Laval nozzle (convergent, throat, divergent) and three Mach disks in the exhaust plume
const NOZZLE_ICON = 'svg:M1,7H7L9.5,10.8H10L14,7.5V16.5L10,13.2H9.5L7,17H1Z'
    + 'M15.3,12a1,3.2 0 1,0 2,0a1,3.2 0 1,0 -2,0Z'
    + 'M18.55,12a0.85,2.4 0 1,0 1.7,0a0.85,2.4 0 1,0 -1.7,0Z'
    + 'M21.6,12a0.7,1.6 0 1,0 1.4,0a0.7,1.6 0 1,0 -1.4,0Z'
// milliseconds before the loading bar appears: a page already loaded opens without it
const ROUTE_LOADING_DELAY = 150

export default {
    name: 'App',
    components: { MeteorNews, ChristmasDecor, ChristmasGarland, SeasonDecor, SeasonGarland, LocaleSwitcher },
    data: () => ({
        nozzleIcon: NOZZLE_ICON,
        drawer: false,
        group: null,
        highlightNewsFct1 : !localStorage.getItem('newsFct1Shown'),
        showBackupReminder: false,
        exporting: false,
        routeLoading: false,
        // seasonal decoration of the app bar, from the date or forced with ?saison=<id> (see modules/seasons.mjs)
        season: currentSeason()
    }),
    computed: {
        // "Meteor" in production, "Meteor PR-<number>" or "Meteor pré-prod" on the test environments
        appName() {
            return brandName(import.meta.env.MODE, window.location.hostname)
        }
    },
    watch: {
        group() {
            this.drawer = false
        },
        // checked at each page change: the reminder appears during the visit when the delay is over
        $route() {
            this.checkBackupReminder()
        }
    },
    created() {
        // the bar appears only when the navigation lasts (code of the page downloaded on its first visit)
        let timer = null
        const done = () => {
            clearTimeout(timer)
            this.routeLoading = false
        }
        this.$router.beforeEach((to, from) => {
            if (to.path !== from.path) {
                clearTimeout(timer)
                timer = setTimeout(() => { this.routeLoading = true }, ROUTE_LOADING_DELAY)
            }
        })
        this.$router.afterEach(done)
        this.$router.onError(done)
    },
    mounted() {
        this.checkBackupReminder()
    },
    methods: {
        hasGarland,
        checkBackupReminder() {
            this.showBackupReminder = needsBackupReminder()
        },
        snoozeReminder() {
            snoozeBackupReminder()
            this.showBackupReminder = false
        },
        async exportFromReminder() {
            this.exporting = true
            try {
                await downloadBackup()
                this.showBackupReminder = false
            } catch (error) {
                // the backup page shows the stored data and lets the user try again
                console.error(error)
                this.showBackupReminder = false
                this.$router.push('/backup')
            } finally {
                this.exporting = false
            }
        },
        hideBadgeFct1() {
            localStorage.setItem('newsFct1Shown', true)
            this.highlightNewsFct1 = false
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
    /* bar content above the seasonal decoration (the loading bar keeps its absolute position, out of the flow) */
    .meteor-appbar :deep(.v-toolbar__content) > :not(.bar-decor, .v-progress-linear) {
        position: relative;
        z-index: 1;
    }
    .meteor-appbar :deep(.v-toolbar__content) > .v-progress-linear {
        z-index: 2;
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
