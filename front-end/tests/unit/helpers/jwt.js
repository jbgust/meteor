// builds a JWT that jwt-decode can read: the signature is not checked by the frontend
export function buildJwt(claims) {
    const encode = (json) => btoa(JSON.stringify(json)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
    return `${encode({ alg: 'HS512' })}.${encode(claims)}.signature`
}

export function validClaims(extraClaims = {}) {
    return { sub: 'dev@meteor.fr', exp: Math.floor(Date.now() / 1000) + 3600, donator: false, ...extraClaims }
}
