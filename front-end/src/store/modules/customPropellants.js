// Custom propellants saved in the browser (metric units)
import { t } from '@/i18n/index.js'
import { propellantRepository } from '@/modules/localRepository.mjs'

const state = () => ({
    customPropellants: propellantRepository.list(),
    loadingPropellant: false
})

const getters = {
    customPropellants: (state) => state.customPropellants,
    loadingPropellant: (state) => state.loadingPropellant
}

const actions = {
    loadCustomPropellants({ commit }, showError = (message) => console.error(message)) {
        try {
            commit('setCustomPropellants', propellantRepository.list())
        } catch (error) {
            console.error(error)
            showError(t('propellants.loadFailed'))
        }
    },
    deletePropellant({ dispatch }, { propellant, showError = (message) => console.error(message), successCallback = () => {} }) {
        try {
            propellantRepository.remove(propellant.id)
            successCallback()
        } catch (error) {
            console.error(error)
            showError(t('propellants.deleteFailed'))
        }
        dispatch('loadCustomPropellants')
    }
}

const mutations = {
    setCustomPropellants(state, customPropellants) {
        state.customPropellants = customPropellants
    },
    setLoadingPropellant(state, isLoading) {
        state.loadingPropellant = isLoading
    }
}

export default {
    namespaced: true,
    state,
    getters,
    actions,
    mutations
}
