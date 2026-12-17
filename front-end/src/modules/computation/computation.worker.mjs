// Web Worker of the computations: shaped grains take several seconds, the page stays usable meanwhile.
import { handleComputation } from './computationHandlers.mjs'

self.onmessage = ({ data: { id, kind, payload } }) => {
    self.postMessage({ id, ...handleComputation(kind, payload) })
}
