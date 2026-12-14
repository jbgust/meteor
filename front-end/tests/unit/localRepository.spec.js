import { describe, expect, it, beforeEach } from 'vitest'
import { createRepository, DuplicateNameError } from '@/modules/localRepository.mjs'

describe('Local repository (browser storage)', () => {
    let repository

    beforeEach(() => {
        localStorage.clear()
        repository = createRepository('test.items')
    })

    it('creates an item with an id', () => {
        const saved = repository.save({ name: 'Motor A', description: null, json: '{}' })

        expect(saved.id).toBeTruthy()
        expect(repository.get(saved.id)).toEqual(saved)
        expect(JSON.parse(localStorage.getItem('test.items'))).toEqual([saved])
    })

    it('updates an item with its id', () => {
        const saved = repository.save({ name: 'Motor A', json: '{}' })

        repository.save({ ...saved, json: '{"a":1}' })

        expect(repository.list()).toEqual([{ ...saved, json: '{"a":1}' }])
    })

    it('refuses two items with the same name', () => {
        const saved = repository.save({ name: 'Motor A' })

        expect(() => repository.save({ name: 'Motor A' })).toThrow(DuplicateNameError)
        // the same item keeps its name
        expect(() => repository.save({ ...saved, description: 'new' })).not.toThrow()
    })

    it('lists the items by name', () => {
        repository.save({ name: 'B' })
        repository.save({ name: 'A' })

        expect(repository.list().map(item => item.name)).toEqual(['A', 'B'])
    })

    it('removes an item', () => {
        const saved = repository.save({ name: 'A' })

        repository.remove(saved.id)

        expect(repository.list()).toEqual([])
        expect(repository.get(saved.id)).toBeNull()
    })

    it('ignores corrupted data', () => {
        localStorage.setItem('test.items', 'not json')

        expect(repository.list()).toEqual([])
    })
})
