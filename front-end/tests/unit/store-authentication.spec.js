import { expect, test, describe } from 'vitest'
import storeAuthConfig from '../../src/store/modules/authentication.js'
import Axios from 'axios'
const TOKEN_STORAGE_KEY = 'accessToken-1'
import { createStore } from 'vuex'
import { buildJwt, validClaims } from './helpers/jwt.js'

describe('Test authentication store', () => {
    test('should mutate token', () => {
        const store = createStoreVuex()
        expect(store.state.accessToken).toBe(null)
        const token = buildToken()

        store.commit('setToken', token.accessToken)
        expect(store.state.accessToken).toBe(token.accessToken)
    })

    // TODO test désactiver car maintenant en prend en compte la date d'expiration
    // mettre en place un regénération de token
    test.skip('should identified logged user', () => {
        const store = createStoreVuex()
        expect(store.getters.isLogged).toBe(false)
        const token = buildToken()

        store.commit('setToken', token.accessToken)
        expect(store.getters.isLogged).toBe(true)
    })

    test('should load token', () => {
        const store = createStoreVuex()
        const token = buildToken()
        localStorage.setItem(TOKEN_STORAGE_KEY, token.accessToken)

        store.dispatch('loadToken')
        expect(store.state.accessToken).toEqual(token.accessToken)
        expect(Axios.defaults.headers.common['Authorization']).toEqual(`Bearer ${token.accessToken}`)
    })

    test('should not load token if not saved', () => {
        const store = createStoreVuex()
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        store.dispatch('loadToken')
        expect(store.state.accessToken).toBeNull()
    })

    test('should save token', () => {
        const store = createStoreVuex()
        const token = buildToken()
        expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()

        store.dispatch('saveToken', token)

        expect(store.state.accessToken).toEqual(token.accessToken)
        expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toEqual(token.accessToken)
        expect(Axios.defaults.headers.common['Authorization']).toEqual(`Bearer ${token.accessToken}`)
    })

    test('should clear token', () => {
        const store = createStoreVuex()
        const token = buildToken()

        store.dispatch('saveToken', token)
        expect(store.state.accessToken).toEqual(token.accessToken)

        store.dispatch('clearToken')
        expect(store.state.accessToken).toBeNull()
        expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
        expect(Axios.defaults.headers.common['Authorization']).toBeUndefined()
    })

    test('should identify beta tester', () => {
        const store = createStoreVuex()
        expect(store.getters.isBetaTester).toBe(false)

        store.commit('setToken', buildJwt(validClaims({ betaTester: true })))
        expect(store.getters.isBetaTester).toBe(true)

        store.commit('setToken', buildJwt(validClaims()))
        expect(store.getters.isBetaTester).toBe(false)
    })

    test('should identify admin', () => {
        const store = createStoreVuex()
        expect(store.getters.isAdmin).toBe(false)

        store.commit('setToken', buildJwt(validClaims({ admin: true })))
        expect(store.getters.isAdmin).toBe(true)

        store.commit('setToken', buildJwt(validClaims({ betaTester: true })))
        expect(store.getters.isAdmin).toBe(false)
    })

    function createStoreVuex() {
        // state is a factory function: every store gets a fresh state
        return createStore(storeAuthConfig)
    }

    function buildToken() {
        return { accessToken: 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJkZXZAbWV0ZW9yLmZyIiwiaWF0IjoxNjEzNDY5MjQ5LCJleHAiOjE2MTM0NjkzMDksImRvbmF0b3IiOmZhbHNlfQ.Sq2bsj0JbDA7RT_4KMMhdsTObt0r0cjUM107r8emct4dPyK0OTHZ8Gb3OEuY9K3POlKI_dj2WoCVGSFExxqsjQ' }
    }
})
