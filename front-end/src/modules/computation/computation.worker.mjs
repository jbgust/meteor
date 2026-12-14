// Web Worker des calculs : les grains à forme demandent plusieurs secondes, la page reste utilisable pendant ce temps.
import { handleComputation } from './computationHandlers.mjs'

self.onmessage = ({ data: { id, kind, payload } }) => {
    self.postMessage({ id, ...handleComputation(kind, payload) })
}
