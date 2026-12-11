// Messages of a lazy-loaded chunk that does not load: Chrome/Edge and Firefox ("dynamically imported module"),
// Safari ("Importing a module script failed"), Vite when the CSS of the chunk fails ("Unable to preload CSS").
const CHUNK_LOAD_ERROR = /dynamically imported module|Importing a module script failed|Unable to preload CSS/

export function isChunkLoadError(error) {
    return CHUNK_LOAD_ERROR.test(error?.message ?? '')
}
