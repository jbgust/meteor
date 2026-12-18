import { expect, test, describe } from 'vitest'
import { extractIdFromHateoasResponse, isAdmin, isBetaTester, shortLabel } from '@/modules/utils.mjs'
import { buildJwt, validClaims } from './helpers/jwt.js'

describe('Tests Utils module', () => {
    test('Should extract entity ID from HATEOAS response', () => {
        const hateoasResponse = {
            data: {
                name: 'TEST',
                description: null,
                json: '{"k":"1","density":"1","molarMass":"1","burnRateCoefficient":"1","pressureExponent":"1","cstar":"1","burnRateDataSet":null}',
                _links: {
                    self: {
                        href: 'http://localhost:8090/propellants/229a2583-8a79-438f-a87a-b8c05bc2513a'
                    },
                    meteorPropellant: {
                        href: 'http://localhost:8090/propellants/229a2583-8a79-438f-a87a-b8c05bc2513a{?projection}',
                        templated: true
                    }
                }
            }
        }
        expect(extractIdFromHateoasResponse(hateoasResponse)).toEqual('229a2583-8a79-438f-a87a-b8c05bc2513a')
    })

    test('Should reduce label size', () => {
        expect(shortLabel('azertyuiop', 4)).toEqual('azer...')
        expect(shortLabel('azertyuiop', 10)).toEqual('azertyuiop')
    })

    test('Should identify a beta tester from the token', () => {
        expect(isBetaTester(buildJwt(validClaims({ betaTester: true })))).toBe(true)
        expect(isBetaTester(buildJwt(validClaims({ betaTester: false })))).toBe(false)
    })

    test('Should not identify as beta tester a token without the betaTester claim', () => {
        // token issued before the beta tester role: users already logged in during the release
        expect(isBetaTester(buildJwt(validClaims()))).toBe(false)
    })

    test('Should not identify as beta tester without a valid token', () => {
        expect(isBetaTester(null)).toBe(false)
        expect(isBetaTester('not a token')).toBe(false)
        expect(isBetaTester(buildJwt({ ...validClaims({ betaTester: true }), exp: 1 }))).toBe(false)
    })

    test('Should identify admin with the admin claim of the token', () => {
        expect(isAdmin(buildJwt(validClaims({ admin: true })))).toBe(true)
        expect(isAdmin(buildJwt(validClaims({ admin: false })))).toBe(false)
        // token issued before the admin claim
        expect(isAdmin(buildJwt(validClaims()))).toBe(false)
    })

    test('Should not identify as admin without a valid token', () => {
        expect(isAdmin(null)).toBe(false)
        expect(isAdmin('not a token')).toBe(false)
        expect(isAdmin(buildJwt({ ...validClaims({ admin: true }), exp: 1 }))).toBe(false)
    })
})
