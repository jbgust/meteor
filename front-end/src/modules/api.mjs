// Configuration of the HTTP client of the METEOR API (AWS Lambda behind CloudFront, same origin as the site).
import Axios from 'axios'

/**
 * CloudFront signs the requests sent to the Lambda function URL (origin access control): the body of a
 * POST must come with its SHA-256 hash, in hexadecimal, in the x-amz-content-sha256 header.
 */
export async function sha256Hex(text) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function signPayload(config) {
    if (config.data === undefined || config.data === null) {
        return config
    }
    // serialized here so that the hash and the sent body are the same bytes
    const body = typeof config.data === 'string' ? config.data : JSON.stringify(config.data)
    config.data = body
    config.headers = config.headers || {}
    if (typeof config.headers.set === 'function') {
        config.headers.set('Content-Type', 'application/json')
        config.headers.set('x-amz-content-sha256', await sha256Hex(body))
    } else {
        config.headers['Content-Type'] = 'application/json'
        config.headers['x-amz-content-sha256'] = await sha256Hex(body)
    }
    return config
}

export function configureApi(axios = Axios, baseURL = import.meta.env.VITE_METEOR_BACKEND_BASE_URL || '/api') {
    axios.defaults.baseURL = baseURL
    axios.interceptors.request.use(signPayload)
}
