import { run } from './mock.mjs'

self.onmessage = ({ data }) => self.postMessage(run(data))
