import { createStore } from 'vuex'
import authentication from './modules/authentication.js'
import customPropellants from '@/store/modules/customPropellants.js'
import motors from '@/store/modules/motors.js'
import computation from '@/store/modules/computation.js'

export default createStore({
    modules: {
        authentication,
        customPropellants,
        motors,
        computation
    },
    strict: import.meta.env.DEV
})
