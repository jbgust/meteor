// Composables
import { createRouter, createWebHistory } from 'vue-router'
import Signin from '@/components/authentication/Signin.vue'
import Signup from '@/components/authentication/Signup.vue'
import LostPassword from '@/components/authentication/LostPassword.vue'
import TokenValidator from '@/components/authentication/TokenValidator.vue'
import Home from '@/components/Home.vue'
// loaded on demand: it pulls amCharts, the largest dependency
const MotorDesignTool = () => import('@/components/MotorDesignTool.vue')
const RocketDesignTool = () => import('@/components/rocket/RocketDesignTool.vue')
const MigrationMailAdmin = () => import('@/components/admin/MigrationMailAdmin.vue')
import { TOKEN_STORAGE_KEY } from '@/store/modules/authentication.js'
import { isAdmin, isBetaTester, isTokenValid } from '@/modules/utils.mjs'
import LearnRocketry from '@/components/LearnRocketry.vue'
import { isChunkLoadError } from '@/router/chunkLoadError.js'

const routes = [
    {
        path: '/signin',
        name: 'Signin',
        component: Signin,
        meta: {
            publicAccess: true
        }
    },
    {
        path: '/signup',
        name: 'Signup',
        component: Signup,
        meta: {
            publicAccess: true
        }
    },
    {
        path: '/lost-password',
        name: 'LostPassword',
        component: LostPassword,
        meta: {
            publicAccess: true
        }
    },
    {
        path: '/validate',
        name: 'TokenValidator',
        component: TokenValidator,
        meta: {
            publicAccess: true
        }
    },
    {
        path: '/learn',
        name: 'LearnRocketry',
        component: LearnRocketry,
        meta: {
            publicAccess: true
        }
    },
    {
        path: '/home',
        name: 'Home',
        component: Home,
        meta: {
            publicAccess: true
        }
    },
    {
        path: '/demo',
        name: 'Demo : Solid rocket motor design',
        component: MotorDesignTool,
        props: {
            demo: true
        },
        meta: {
            publicAccess: true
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
        },
        meta: {
            publicAccess: true
        }
    },
    {
        path: '/rocketDesign',
        name: 'Rocket design',
        component: RocketDesignTool,
        meta: {
            betaTester: true
        }
    },
    {
        path: '/admin/migration',
        name: 'Migration mail',
        component: MigrationMailAdmin,
        meta: {
            admin: true
        }
    },
    { path: '/:pathMatch(.*)*', redirect: '/home' }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

router.beforeEach(to => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!to.meta.publicAccess && !isTokenValid(token)) return { name: 'Signin' }
    if (to.meta.betaTester && !isBetaTester(token)) return { path: '/home' }
    if (to.meta.admin && !isAdmin(token)) return { path: '/home' }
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
