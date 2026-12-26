---
'eventsource-parser': patch
---

When `maxBufferSize` is set, the parser now copies buffered `data` values so that small
fields no longer keep entire input chunks in memory while an event is incomplete.
This also applies to `EventSourceParserStream`.

Thanks to [@marco8154](https://github.com/marco8154) for the report and patch.
