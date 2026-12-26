import {encode} from 'eventsource-encoder'
import {expect, test, vi} from 'vitest'

import {ParseError} from '../src/errors.ts'
import {type EventSourceMessage, EventSourceParserStream} from '../src/stream.ts'

test('can use `EventSourceParserStream`', async () => {
  let fixture = ''
  for (let i = 0; i < 10; i++) {
    fixture += encode({data: `Hello ${i}`, event: 'foo', id: `evt-${i}`})
  }

  const response = new Response(fixture)
  if (!response.body) {
    throw new Error('No body')
  }

  const eventStream = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream())
    .getReader()

  const chunks: EventSourceMessage[] = []
  for (;;) {
    const {done, value} = await eventStream.read()
    if (!done) {
      chunks.push(value)
      continue
    }

    expect(chunks).toHaveLength(10)
    expect(chunks[0]).toMatchObject({
      data: 'Hello 0',
      event: 'foo',
      id: 'evt-0',
    })
    expect(chunks[9]).toMatchObject({
      data: 'Hello 9',
      event: 'foo',
      id: 'evt-9',
    })
    return
  }
})

test('reports IDs from blocks without data', async () => {
  const onId = vi.fn()
  const response = new Response('id: 42\n\ndata: hello\n\n')
  if (!response.body) {
    throw new Error('No body')
  }

  const eventStream = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream({onId}))
    .getReader()

  await eventStream.read()
  expect(onId).toHaveBeenCalledOnce()
  expect(onId).toHaveBeenCalledWith('42')
})

test('maxBufferSize: terminates the stream when onError is `terminate`', async () => {
  const response = new Response(`data: ${'x'.repeat(1024)}`)
  if (!response.body) {
    throw new Error('No body')
  }

  const eventStream = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream({maxBufferSize: 64, onError: 'terminate'}))
    .getReader()

  await expect(eventStream.read()).rejects.toBeInstanceOf(ParseError)
})

test('maxBufferSize: invokes custom onError function and errors the stream', async () => {
  const onError = vi.fn()
  const response = new Response(`data: ${'x'.repeat(1024)}`)
  if (!response.body) {
    throw new Error('No body')
  }

  const eventStream = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream({maxBufferSize: 64, onError}))
    .getReader()

  // Overflow is fatal, so the stream errors even though `onError` is a function
  // (not 'terminate'). The user's `onError` still fires so they can observe the error.
  await expect(eventStream.read()).rejects.toMatchObject({
    type: 'max-buffer-size-exceeded',
  })

  expect(onError).toHaveBeenCalled()
  const error = onError.mock.calls[0]?.[0]
  expect(error).toBeInstanceOf(ParseError)
  expect(error).toMatchObject({type: 'max-buffer-size-exceeded'})
})

test('maxBufferSize: errors before dispatching overflowing data in one chunk', async () => {
  const onError = vi.fn()
  const stream = new EventSourceParserStream({maxBufferSize: 8, onError})
  const chunk = 'data: 1234\ndata: 5678\n\ndata: later\n\n'

  await expectStreamError(stream, chunk, {type: 'max-buffer-size-exceeded'})
  expect(onError).toHaveBeenCalledTimes(1)
})

test('stops parsing the current chunk when onError is `terminate`', async () => {
  const onId = vi.fn()
  const onRetry = vi.fn()
  const onComment = vi.fn()
  const stream = new EventSourceParserStream({onError: 'terminate', onId, onRetry, onComment})
  const chunk = 'bogus\nretry: 5\n: comment\nid: 7\ndata: lost\n\n'

  await expectStreamError(stream, chunk, {type: 'unknown-field', line: 'bogus'})

  // The event with ID 7 was never delivered, so its ID must not be reported either
  expect(onId).not.toHaveBeenCalled()
  expect(onRetry).not.toHaveBeenCalled()
  expect(onComment).not.toHaveBeenCalled()
})

// Write directly so the error and everything after it arrive in one call to feed().
async function expectStreamError(
  stream: EventSourceParserStream,
  chunk: string,
  error: Partial<ParseError>,
) {
  const reader = stream.readable.getReader()
  const writer = stream.writable.getWriter()
  const results = await Promise.allSettled([reader.read(), writer.write(chunk)])
  const failure = {status: 'rejected', reason: error}
  expect(results).toMatchObject([failure, failure])
}
