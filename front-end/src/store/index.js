import { createStore } from 'vuex'
import customPropellants from '@/store/modules/customPropellants.js'
import motors from '@/store/modules/motors.js'
import computation from '@/store/modules/computation.js'

export default createStore({
    modules: {
        customPropellants,
        motors,
        computation
    },
    strict: import.meta.env.DEV
})
