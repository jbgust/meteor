import { defineStore } from 'pinia'
import { cloneMotor } from '@/modules/computationUtils.mjs'

// Current and previous motor computations, compared on the motor design page
export const useComputationStore = defineStore('computation', {
    state: () => ({
        previousComputation: null,
        currentComputation: null,
        compareWithPrevious: false,
        useAsRef: false,
        previousMotors: [],
        // id of the saved motor (/motors) of the current computation, null when it isn't saved
        currentMotorId: null
    }),
    getters: {
        getPreviousMotorComputation: (state) => ({ ...state.previousMotors[1] })
    },
    actions: {
        setCurrentComputation(currentComputation) {
            this.currentComputation = currentComputation
        },
        switchResults() {
            const lastComputation = this.currentComputation
            this.currentComputation = this.previousComputation
            if (this.useAsRef) {
                this.previousMotors[0] = this.previousMotors[1]
            } else {
                this.previousMotors = [this.previousMotors[1], this.previousMotors[0]]
                this.previousComputation = lastComputation
            }
        },
        saveCurrentMotor(motorConfiguration) {
            this.previousMotors = [cloneMotor(motorConfiguration), this.previousMotors[0]]
        },
        setCurrentMotorId(motorId) {
            this.currentMotorId = motorId || null
        },
        setPreviousComputation(previousComputation) {
            if (!this.useAsRef) {
                this.previousComputation = previousComputation
            }
        },
        setCompareWithPrevious(compareWithPrevious) {
            this.compareWithPrevious = compareWithPrevious
            if (!compareWithPrevious) {
                this.useAsRef = false
            }
        },
        toggleUseAsRef() {
            this.useAsRef = !this.useAsRef
            if (this.useAsRef) {
                this.previousComputation = this.currentComputation
                this.previousMotors[1] = this.previousMotors[0]
            }
        }
    }
})
