// Motors saved in the browser
import { t } from '@/i18n/index.js'
import { motorRepository } from '@/modules/localRepository.mjs'

const state = () => ({
    motors: [],
    loadingMotors: false
})

const getters = {
    motors: (state) => state.motors,
    loadingMotors: (state) => state.loadingMotors
}

const actions = {
    loadMotors({ commit }, showError = (message) => console.error(message)) {
        try {
            commit('setMotors', motorRepository.list())
        } catch (error) {
            console.error(error)
            showError(t('motors.loadFailed'))
        }
    },
    deleteMotor({ dispatch }, { motor, showError = (message) => console.error(message) }) {
        try {
            motorRepository.remove(motor.id)
        } catch (error) {
            console.error(error)
            showError(t('motors.deleteFailed'))
        }
        dispatch('loadMotors')
    }
}

const mutations = {
    setMotors(state, motors) {
        state.motors = motors
    },
    setLoadingMotors(state, isLoading) {
        state.loadingMotors = isLoading
    }
}

export default {
    namespaced: true,
    state,
    getters,
    actions,
    mutations
}
