import { describe, expect, it, vi } from 'vitest'
import {
    getMigrationMailPreview,
    getMigrationMailStatus,
    isValidEndDate,
    sendMigrationMailBatch,
    sendMigrationMailTest
} from '../../src/modules/migrationMail.mjs'

describe('Migration mail (admin)', () => {
    it('gets the progress of the mailing', async () => {
        const status = { total: 120, remaining: 80 }
        const http = { get: vi.fn().mockResolvedValue({ data: status }) }

        expect(await getMigrationMailStatus({ http })).toEqual(status)
        expect(http.get).toHaveBeenCalledWith('/admin/migration-mail')
    })

    it('gets the mail for an end of service date', async () => {
        const mail = { subject: 'METEOR is moving', html: '<html></html>' }
        const http = { get: vi.fn().mockResolvedValue({ data: mail }) }

        expect(await getMigrationMailPreview('2027-03-31', { http })).toEqual(mail)
        expect(http.get).toHaveBeenCalledWith('/admin/migration-mail/preview', { params: { endDate: '2027-03-31' } })
    })

    it('sends the mail to one address to check it', async () => {
        const http = { post: vi.fn().mockResolvedValue({ status: 204 }) }

        await sendMigrationMailTest(' admin@meteor.fr ', '2027-03-31', { http })

        expect(http.post).toHaveBeenCalledWith('/admin/migration-mail/test', { receiver: 'admin@meteor.fr', endDate: '2027-03-31' })
    })

    it('sends the next batch and gives its result', async () => {
        const result = { sent: 19, failed: 1, remaining: 61 }
        const http = { post: vi.fn().mockResolvedValue({ data: result }) }

        expect(await sendMigrationMailBatch(20, '2027-03-31', { http })).toEqual(result)
        expect(http.post).toHaveBeenCalledWith('/admin/migration-mail/send', { batchSize: 20, endDate: '2027-03-31' })
    })

    it('accepts an end of service date from today', () => {
        const today = new Date(2027, 0, 15, 12)
        expect(isValidEndDate('2027-01-15', today)).toBe(true)
        expect(isValidEndDate('2027-03-31', today)).toBe(true)
        expect(isValidEndDate('2027-01-14', today)).toBe(false)
        expect(isValidEndDate('', today)).toBe(false)
        expect(isValidEndDate(null, today)).toBe(false)
    })
})
