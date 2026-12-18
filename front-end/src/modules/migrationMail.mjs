import Axios from 'axios'

/**
 * Mass mailing announcing the migration to the serverless METEOR (admin page, ADMIN role checked by the server).
 * The server remembers who received the mail: each batch goes to the next users who have not received it yet.
 * The end of service date of METEOR (YYYY-MM-DD), entered by the admin, is written in the mail.
 */

/** Progress of the mailing: { total, remaining }. */
export async function getMigrationMailStatus({ http = Axios } = {}) {
    const response = await http.get('/admin/migration-mail')
    return response.data
}

/** The mail as the users receive it for this end of service date: { subject, html }. */
export async function getMigrationMailPreview(endDate, { http = Axios } = {}) {
    const response = await http.get('/admin/migration-mail/preview', { params: { endDate } })
    return response.data
}

/** Sends the mail to one address, to check it: no user is marked as notified. */
export async function sendMigrationMailTest(receiver, endDate, { http = Axios } = {}) {
    await http.post('/admin/migration-mail/test', { receiver: receiver.trim(), endDate })
}

/** Sends the mail to the next batchSize users: { sent, failed, remaining }. */
export async function sendMigrationMailBatch(batchSize, endDate, { http = Axios } = {}) {
    const response = await http.post('/admin/migration-mail/send', { batchSize, endDate })
    return response.data
}

/** The end of service date can be today or later (the server refuses a past date). */
export function isValidEndDate(endDate, today = new Date()) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(endDate || '')) {
        return false
    }
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    return endDate >= localToday
}
