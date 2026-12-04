import {expect, test} from 'vitest'

import {createParser} from '../src/parse.ts'

type Recorded =
  | {type: 'event'; id: string | undefined; event: string | undefined; data: string}
  | {type: 'id'; value: string}
  | {type: 'retry'; value: number}
  | {type: 'comment'; value: string}

/**
 * Feeds the chunks to a new parser and records every callback in order. `onError` is left out
 * on purpose: lines that cannot become a valid field may be discarded before they are complete,
 * so whether an unknown field is reported depends on where the chunks are split.
 */
function parse(chunks: string[]): Recorded[] {
  const recorded: Recorded[] = []
  const parser = createParser({
    onEvent: ({id, event, data}) => recorded.push({type: 'event', id, event, data}),
    onId: (value) => recorded.push({type: 'id', value}),
    onRetry: (value) => recorded.push({type: 'retry', value}),
    onComment: (value) => recorded.push({type: 'comment', value}),
  })

  for (const chunk of chunks) {
    parser.feed(chunk)
  }

  return recorded
}

const streams: [name: string, stream: string][] = [
  ['line feeds', 'id: 1\nevent: tick\ndata: one\ndata: two\n\n: comment\nretry: 50\ndata: ✔\n\n'],
  [
    'carriage returns',
    'id: 1\revent: tick\rdata: one\rdata: two\r\r: comment\rretry: 50\rdata: ✔\r\r',
  ],
  [
    'carriage returns and line feeds',
    'id: 1\r\nevent: tick\r\ndata: one\r\ndata: two\r\n\r\n: comment\r\nretry: 50\r\ndata: ✔\r\n\r\n',
  ],
  ['mixed line endings', 'data: a\r\rdata: b\n\ndata: c\r\n\r\ndata: d\n\r\ndata: e\r\n\n'],
  ['decoded byte-order mark', '\uFEFFdata: bom\n\ndata: \uFEFFkept\n\n'],
  ['raw byte-order mark', '\xEF\xBB\xBFdata: bom\n\ndata: \xEF\xBB\xBFkept\n\n'],
  ['fields without a space or a value', 'data:no-space\ndata\nevent\nid\n\ndata:  two spaces\n\n'],
  [
    'invalid and unknown fields',
    'data: one\nfoo: bar\r\ndata: two\rno separator\rdata: three\r\ndatum: x\ndata: four\n\nretry: 50ms\n\n',
  ],
  ['id with a NULL character', 'id: 1\ndata: a\n\nid: 2\u0000\ndata: b\n\n'],
  ['surrogate pairs', 'event: emoji\ndata: 👋🌍\n\ndata: 𝒳\n\n'],
]

test.each(streams)('%s: every two-way split parses like the whole stream', (_name, stream) => {
  const whole = parse([stream])
  expect(whole.length).toBeGreaterThan(0)

  for (let i = 1; i < stream.length; i++) {
    expect(parse([stream.slice(0, i), stream.slice(i)]), `split at ${i}`).toEqual(whole)
  }
})

test.each(streams)('%s: every three-way split parses like the whole stream', (_name, stream) => {
  const whole = parse([stream])

  for (let i = 1; i < stream.length - 1; i++) {
    for (let j = i + 1; j < stream.length; j++) {
      const chunks = [stream.slice(0, i), stream.slice(i, j), stream.slice(j)]
      expect(parse(chunks), `split at ${i} and ${j}`).toEqual(whole)
    }
  }
})

test.each(streams)('%s: one code unit per chunk parses like the whole stream', (_name, stream) => {
  expect(parse(stream.split(''))).toEqual(parse([stream]))
})
