export function shortLabel(label, maxLength = 50) {
    if (label && label.length > maxLength) {
        return `${label.substring(0, maxLength)}...`
    }
    return label
}

export function scrollToElement(elementId, options = { behavior: "smooth", block: "start", inline: "start" }) {
    const elementById = document.getElementById(elementId)
    if(elementById) {
        elementById.scrollIntoView(options);
    }
}
