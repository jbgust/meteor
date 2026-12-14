import { expect, test, describe } from 'vitest'
import { shortLabel } from '@/modules/utils.mjs'

describe('Tests Utils module', () => {
    test('Should reduce label size', () => {
        expect(shortLabel('azertyuiop', 4)).toEqual('azer...')
        expect(shortLabel('azertyuiop', 10)).toEqual('azertyuiop')
    })
})
