---
'eventsource-parser': patch
---

Stop parsing the current chunk as soon as `EventSourceParserStream` encounters a parse error
with `onError: 'terminate'`. This prevents callbacks such as `onId` from running for later events
in the same chunk.

The pending `writer.write()` now rejects with the same `ParseError` as the reader, including
when the stream exceeds `maxBufferSize`.
