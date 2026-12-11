import { describe, expect, it } from 'vitest'
import { isChunkLoadError } from '@/router/chunkLoadError.js'

describe('isChunkLoadError', () => {
    it.each([
        // Chrome, Edge
        'Failed to fetch dynamically imported module: https://meteor.open-sky.fr/assets/MotorDesignTool-BZNyRMAr.js',
        // Firefox
        'error loading dynamically imported module: https://meteor.open-sky.fr/assets/MotorDesignTool-BZNyRMAr.js',
        // Safari
        'Importing a module script failed.',
        // Vite, when the CSS of the chunk does not load
        'Unable to preload CSS for /assets/MotorDesignTool-DAonPeuh.css'
    ])('recognizes "%s"', message => {
        expect(isChunkLoadError(new Error(message))).toBe(true)
    })

    it('ignores the other errors', () => {
        expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false)
    })

    it('ignores an error without message', () => {
        expect(isChunkLoadError({})).toBe(false)
    })
})
