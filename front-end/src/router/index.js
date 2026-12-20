// Composables
import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/components/Home.vue'
// loaded on demand: they pull ECharts, the largest dependency
const MotorDesignTool = () => import('@/components/MotorDesignTool.vue')
const RocketDesignTool = () => import('@/components/rocket/RocketDesignTool.vue')
import LearnRocketry from '@/components/LearnRocketry.vue'
import BackupPage from '@/components/BackupPage.vue'
import { isChunkLoadError } from '@/router/chunkLoadError.js'

const routes = [
    {
        path: '/learn',
        name: 'LearnRocketry',
        component: LearnRocketry
    },
    {
        path: '/backup',
        name: 'Backup',
        component: BackupPage
    },
    {
        path: '/home',
        name: 'Home',
        component: Home
    },
    {
        path: '/demo',
        name: 'Demo : Solid rocket motor design',
        component: MotorDesignTool,
        props: {
            demo: true
        }
    },
    {
        path: '/motorDesign',
        name: 'Solid rocket motor design',
        component: MotorDesignTool,
        props: {
            demo: false
        }
    },
    {
        path: '/rocket-demo',
        name: 'Demo : Rocket design',
        component: RocketDesignTool,
        props: {
            demo: true
        }
    },
    {
        path: '/rocketDesign',
        name: 'Rocket design',
        component: RocketDesignTool
    },
    { path: '/:pathMatch(.*)*', redirect: '/home' }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

// After a deployment, a tab opened on the previous version asks for chunks that no longer exist:
// load the page again to get the new version. Only once per path: if the chunk still fails to load after
// the reload, reloading again would loop forever.
const RELOAD_KEY_PREFIX = 'reload-after-deploy:'

router.onError((error, to) => {
    if (isChunkLoadError(error)) {
        const key = RELOAD_KEY_PREFIX + to.fullPath
        if (!sessionStorage.getItem(key)) {
            sessionStorage.setItem(key, '1')
            window.location.assign(to.fullPath)
        }
    }
})

router.afterEach(to => sessionStorage.removeItem(RELOAD_KEY_PREFIX + to.fullPath))

export default router
