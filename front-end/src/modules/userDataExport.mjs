import Axios from 'axios'

/**
 * Download of all the data of the connected user (GET /export, file "meteor-export" version 1,
 * see contrat/CONTRAT-EXPORT.md): the user imports it in the serverless METEOR, on its Backup page.
 */

const SERVERLESS_URL = import.meta.env.VITE_METEOR_SERVERLESS_URL

/** Address of the serverless METEOR, without trailing slash, or null while it is not announced. */
export function serverlessUrl(url = SERVERLESS_URL) {
    return url ? url.replace(/\/+$/, '') : null
}

/** Host name of the serverless METEOR (rocketry.open-sky.fr), to show the address to the users. */
export function serverlessHost(url = SERVERLESS_URL) {
    const base = serverlessUrl(url)
    return base ? base.replace(/^https?:\/\//, '') : null
}

/** Page of the serverless METEOR that imports the file. */
export function serverlessBackupUrl(url = SERVERLESS_URL) {
    const base = serverlessUrl(url)
    return base ? `${base}/backup` : null
}

/** Same name as the server gives (meteor-sauvegarde-YYYY-MM-DD.json, UTC date). */
export function exportFileName(date = new Date()) {
    return `meteor-sauvegarde-${date.toISOString().slice(0, 10)}.json`
}

function saveFile(blob, fileName) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
}

/**
 * Calls GET /export and saves the file.
 * @return the export (propellants, motors, rockets and the items the server could not export in skipped)
 */
export async function downloadUserDataExport({ http = Axios, save = saveFile, now = new Date() } = {}) {
    const response = await http.get('/export')
    const content = JSON.stringify(response.data, null, 2)
    save(new Blob([content], { type: 'application/json' }), exportFileName(now))
    return response.data
}
