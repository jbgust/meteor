import { describe, expect, it, vi } from 'vitest'
import { downloadUserDataExport, exportFileName, serverlessBackupUrl, serverlessHost, serverlessUrl } from '../../src/modules/userDataExport.mjs'

describe('User data export', () => {
    const exportFile = {
        format: 'meteor-export',
        version: 1,
        exportedAt: '2026-12-17T09:30:00.000Z',
        source: 'meteor-server',
        propellants: [],
        motors: [{ id: '9048315a-a8de-4f3c-ba79-52f5d8f25e43', name: 'Meteor V3', description: null, motor: { version: 3 } }],
        rockets: []
    }

    it('names the file with the UTC date, like the server', () => {
        expect(exportFileName(new Date('2026-12-17T23:30:00-02:00'))).toBe('meteor-sauvegarde-2026-12-18.json')
    })

    it('calls GET /export and saves the JSON file', async () => {
        const http = { get: vi.fn().mockResolvedValue({ data: exportFile }) }
        const save = vi.fn()

        const result = await downloadUserDataExport({ http, save, now: new Date('2026-12-17T10:00:00Z') })

        expect(http.get).toHaveBeenCalledWith('/export')
        expect(result).toEqual(exportFile)
        const [blob, fileName] = save.mock.calls[0]
        expect(fileName).toBe('meteor-sauvegarde-2026-12-17.json')
        expect(blob.type).toBe('application/json')
        expect(JSON.parse(await blob.text())).toEqual(exportFile)
    })

    it('does not save anything when the export fails', async () => {
        const http = { get: vi.fn().mockRejectedValue(new Error('500')) }
        const save = vi.fn()

        await expect(downloadUserDataExport({ http, save })).rejects.toThrow('500')
        expect(save).not.toHaveBeenCalled()
    })

    it('gives the backup page of the serverless METEOR when its address is set', () => {
        expect(serverlessUrl('https://rocketry.open-sky.fr/')).toBe('https://rocketry.open-sky.fr')
        expect(serverlessBackupUrl('https://rocketry.open-sky.fr/')).toBe('https://rocketry.open-sky.fr/backup')
        expect(serverlessUrl('')).toBeNull()
        expect(serverlessBackupUrl(null)).toBeNull()
    })

    it('gives the host name of the new version, to show it to the users', () => {
        expect(serverlessHost('https://rocketry.open-sky.fr/')).toBe('rocketry.open-sky.fr')
        expect(serverlessHost(null)).toBeNull()
    })
})
