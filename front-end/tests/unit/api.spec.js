import { describe, expect, it } from 'vitest'
import { sha256Hex, signPayload } from '@/modules/api.mjs'

describe('API client', () => {
    it('computes the SHA-256 of the body in hexadecimal', async () => {
        expect(await sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
        expect(await sha256Hex('{"a":1}')).toBe('015abd7f5cc57a2dd94b7590f04ad8084273905ee33ec5cebeae62276a97f862')
    })

    it('signs the body sent to CloudFront (origin access control of the Lambda function URL)', async () => {
        const config = await signPayload({ data: { a: 1 }, headers: {} })

        expect(config.data).toBe('{"a":1}')
        expect(config.headers['Content-Type']).toBe('application/json')
        expect(config.headers['x-amz-content-sha256']).toBe('015abd7f5cc57a2dd94b7590f04ad8084273905ee33ec5cebeae62276a97f862')
    })

    it('does not sign requests without body', async () => {
        const config = await signPayload({ headers: {} })

        expect(config.headers['x-amz-content-sha256']).toBeUndefined()
    })
})
