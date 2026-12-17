import { describe, expect, it } from 'vitest'
import { brandName } from '@/modules/brandName.mjs'

describe('brandName', () => {
    it('keeps "Meteor" in production', () => {
        expect(brandName('production', 'rocketry.open-sky.fr')).toBe('Meteor')
    })

    it('shows the PR number on a PR environment', () => {
        expect(brandName('ci', 'pr-42.rocketry.open-sky.fr')).toBe('Meteor PR-42')
    })

    it('shows the preproduction', () => {
        expect(brandName('ci', 'preprod.rocketry.open-sky.fr')).toBe('Meteor pré-prod')
    })

    it('keeps "Meteor CI" for the CI build served elsewhere (Cypress)', () => {
        expect(brandName('ci', 'localhost')).toBe('Meteor CI')
    })
})
