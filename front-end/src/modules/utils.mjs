import { jwtDecode } from 'jwt-decode'

export function extractIdFromHateoasResponse(response) {
    const self = response.data._links.self.href
    return self.substring(self.lastIndexOf('/') + 1, self.length)
}

export function shortLabel(label, maxLength = 50) {
    if (label && label.length > maxLength) {
        return `${label.substring(0, maxLength)}...`
    }
    return label
}

export function decodeToken(token) {
    try {
        return token ? jwtDecode(token) : false
    } catch {
        console.error('Invalid token')
        return false
    }
}

export function isTokenValid(accessToken) {
    const jsonToken = decodeToken(accessToken)
    return jsonToken && jsonToken.exp * 1000 > Date.now() ? jsonToken : false
}

// tokens issued before the beta tester role have no betaTester claim: they are not beta testers
export function isBetaTester(accessToken) {
    return isTokenValid(accessToken).betaTester === true
}

// the server still checks the ADMIN role: this claim only shows the admin pages
export function isAdmin(accessToken) {
    return isTokenValid(accessToken).admin === true
}

export function scrollToElement(elementId, options = { behavior: "smooth", block: "start", inline: "start" }) {
    const elementById = document.getElementById(elementId)
    if(elementById) {
        elementById.scrollIntoView(options);
    }
}
