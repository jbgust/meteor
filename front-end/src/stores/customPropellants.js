import { defineStore } from 'pinia'
import Axios from 'axios'
import { t } from '@/i18n/index.js'

// Custom propellants saved in the browser (/propellants)
export const useCustomPropellantsStore = defineStore('customPropellants', {
    state: () => ({
        customPropellants: [],
        loadingPropellant: false
    }),
    actions: {
        loadCustomPropellants(showError = (message) => console.error(message)) {
            this.loadingPropellant = true
            return Axios.get('/propellants')
                .then((response) => {
                    this.customPropellants = response.data._embedded.meteorPropellants
                })
                .catch((error) => {
                    console.error(error)
                    showError(t('propellants.loadFailed'))
                })
                .finally(() => {
                    this.loadingPropellant = false
                })
        },
        deletePropellant({ propellant, showError = (message) => console.error(message), successCallback = () => {} }) {
            return Axios.delete(`/propellants/${propellant.id}`)
                .then(successCallback)
                .catch((error) => {
                    console.error(error)
                    showError(t('propellants.deleteFailed'))
                })
                .finally(() => this.loadCustomPropellants())
        }
    }
})
