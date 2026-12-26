import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

import {createParser} from '../src/parse.ts'

const chunks: string[] = JSON.parse(readFileSync(0, 'utf8'))
const encoder = new TextEncoder()
const decoder = new TextDecoder()
const encoded = chunks.map((chunk) => encoder.encode(chunk))
const iterations = 1000
let received: string | undefined
const parser = createParser({
  maxBufferSize: 64 * 1024,
  onError(error) {
    throw error
  },
  onEvent(event) {
    received = event.data
  },
})

assert(globalThis.gc, 'Run with --expose-gc')
globalThis.gc()
const before = process.memoryUsage().heapUsed
for (let i = 0; i < iterations; i++) {
  for (const bytes of encoded) {
    // Each decoded chunk must have its own backing string.
    parser.feed(decoder.decode(bytes))
  }
}
globalThis.gc()
const retained = process.memoryUsage().heapUsed - before

// Keep the parser live through GC and verify it retained all of the event data.
assert.equal(received, undefined)
parser.feed('\n')
assert.equal(received, Array(iterations).fill('0123456789abcdef').join('\n'))
process.stdout.write(String(retained))
