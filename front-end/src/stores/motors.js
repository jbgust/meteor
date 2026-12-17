import { defineStore } from 'pinia'
import Axios from 'axios'
import { t } from '@/i18n/index.js'

// Motors saved in the browser (/motors)
export const useMotorsStore = defineStore('motors', {
    state: () => ({
        motors: [],
        loadingMotors: false
    }),
    actions: {
        loadMotors(showError = (message) => console.error(message)) {
            this.loadingMotors = true
            return Axios.get('/motors')
                .then((response) => {
                    this.motors = response.data._embedded.motors
                })
                .catch((error) => {
                    console.error(error)
                    showError(t('motors.loadFailed'))
                })
                .finally(() => {
                    this.loadingMotors = false
                })
        },
        deleteMotor({ motor, showError = (message) => console.error(message) }) {
            return Axios.delete(`/motors/${motor.id}`)
                .catch((error) => {
                    console.error(error)
                    showError(t('motors.deleteFailed'))
                })
                .finally(() => this.loadMotors())
        }
    }
})
