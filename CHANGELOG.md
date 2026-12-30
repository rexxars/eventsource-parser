# 📓 Changelog

## 4.1.5

### Patch Changes

- [#70](https://github.com/rexxars/eventsource-parser/pull/70) [`1e729d1`](https://github.com/rexxars/eventsource-parser/commit/1e729d15a4dd91f5e51d369dca5722bef6688654) Thanks [@fireheartjerry](https://github.com/fireheartjerry)! - Keep an SSE event intact when a callback throws between the CR and LF of a line ending and parsing resumes with the next chunk.

## 4.1.4

### Patch Changes

- [#69](https://github.com/rexxars/eventsource-parser/pull/69) [`6de70bc`](https://github.com/rexxars/eventsource-parser/commit/6de70bcb43687054a6084ee4778047ba665de4fa) Thanks [@rexxars](https://github.com/rexxars)! - When `maxBufferSize` is set, the parser now copies buffered `data` values so that small
  fields no longer keep entire input chunks in memory while an event is incomplete.
  This also applies to `EventSourceParserStream`.

  Thanks to [@marco8154](https://github.com/marco8154) for the report and patch.

- [#63](https://github.com/rexxars/eventsource-parser/pull/63) [`1cf7eb5`](https://github.com/rexxars/eventsource-parser/commit/1cf7eb56fd45ae6dbfff13e593aa9464dcb971b7) Thanks [@marco8154](https://github.com/marco8154)! - Clear the current event's fields before calling `onId` and `onEvent` so they can't carry over
  to the next event if either callback throws.

- [#64](https://github.com/rexxars/eventsource-parser/pull/64) [`940297d`](https://github.com/rexxars/eventsource-parser/commit/940297deef85ad128c30481273ff98c0b07b9eee) Thanks [@marco8154](https://github.com/marco8154)! - Stop parsing the current chunk as soon as `EventSourceParserStream` encounters a parse error
  with `onError: 'terminate'`. This prevents callbacks such as `onId` from running for later events
  in the same chunk.

  The pending `writer.write()` now rejects with the same `ParseError` as the reader, including
  when the stream exceeds `maxBufferSize`.

## 4.1.3

### Patch Changes

- [#47](https://github.com/rexxars/eventsource-parser/pull/47) [`06e67ff`](https://github.com/rexxars/eventsource-parser/commit/06e67ff565560c4232107529cbe15ee1439f7498) Thanks [@Claire-ovo](https://github.com/Claire-ovo)! - Avoid quadratic scanning of chunks containing many CR-terminated lines or a distant CR after LF-terminated lines.

## 4.1.2

### Patch Changes

- [#44](https://github.com/rexxars/eventsource-parser/pull/44) [`12fc382`](https://github.com/rexxars/eventsource-parser/commit/12fc382affa914f8deb150ea4af8e0018637fc51) Thanks [@bensynapse](https://github.com/bensynapse)! - fix: enforce buffer limits while processing a chunk

## 4.1.1

### Patch Changes

- [#41](https://github.com/rexxars/eventsource-parser/pull/41) [`dd82654`](https://github.com/rexxars/eventsource-parser/commit/dd82654e9e6147a1aa4b103926651e22ac518944) Thanks [@sahiinthehood](https://github.com/sahiinthehood)! - Handle leading byte-order marks across empty input chunks and split raw UTF-8 BOM chunks so the first event is not dropped.

## 4.1.0

### Minor Changes

- [#39](https://github.com/rexxars/eventsource-parser/pull/39) [`0482048`](https://github.com/rexxars/eventsource-parser/commit/0482048fb66d4ded8e60c61ffc2fceaeba79eaeb) Thanks [@rexxars](https://github.com/rexxars)! - Added an `onId` callback that reports ID fields when an event block ends, including blocks without
  data.

## 4.0.0

### Major Changes

- [#33](https://github.com/rexxars/eventsource-parser/pull/33) [`39cf365`](https://github.com/rexxars/eventsource-parser/commit/39cf365dcf82c643fcb885267cfe397c84ae357e) Thanks [@rexxars](https://github.com/rexxars)! - Require Node.js 22.12 or higher, drop the CommonJS build, and discard invalid lines instead of buffering them

  **Breaking changes**

  - Node.js 18 and 20 are no longer supported. `engines` now requires `>=22.12`, and the browserslist target moved from `node >= 18` to `node >= 22.12`. Older versions may keep working, but they are no longer tested or guaranteed.
  - The CommonJS build has been removed. The `main` field and the `require` export conditions are gone, so the package resolves to `./dist/index.js` and `./dist/stream.js` only. Node 22.12 and above supports `require(esm)` transparently, so `require('eventsource-parser')` continues to work there.
  - The root `stream.js` file has been removed. It re-exported `./dist/stream.cjs` for React Native and other bundlers without package exports support. Import `eventsource-parser/stream` instead, and make sure your bundler resolves the `exports` field.
  - Invalid lines are now discarded as soon as the parser can tell they cannot become a valid SSE field, rather than being buffered until the line terminator arrives. `onError` is not called for these, and no `line`, `field`, or `value` is retained. Only lines that are complete when found to be invalid still produce a `ParseError` with `type: 'unknown-field'`. This also means `reset({consume: true})` no longer reports pending data that was already discarded.
  - Partial comment lines (starting with `:`) are only buffered when an `onComment` callback is configured. Without one, they are discarded like any other line the parser has no use for.

  **Other changes**

  - A leading byte order mark is now stripped whether it arrives as a decoded `U+FEFF` (for example from a `TextDecoder` created with `ignoreBOM`) or as the raw three byte `0xEF 0xBB 0xBF` sequence. Previously only the raw form was handled.
  - The README documented an `invalid-field` error type that the parser never emitted. The `ErrorType` union is unchanged; the documentation now correctly refers to `unknown-field`.

## [3.1.1](https://github.com/rexxars/eventsource-parser/compare/v3.1.0...v3.1.1) (2026-08-10)

### Bug Fixes

- `id:` line containing a NULL character wiping the buffered event id ([#34](https://github.com/rexxars/eventsource-parser/issues/34)) ([48d24f8](https://github.com/rexxars/eventsource-parser/commit/48d24f8f43f861dac6e81847bd6973909676bc71))

## [3.1.0](https://github.com/rexxars/eventsource-parser/compare/v3.0.8...v3.1.0) (2026-05-27)

### Features

- add `maxBufferSize` option ([#32](https://github.com/rexxars/eventsource-parser/issues/32)) ([9bbcd07](https://github.com/rexxars/eventsource-parser/commit/9bbcd0746d2eecfe70ca4531ef19f52b09f4bae1))

## [3.0.8](https://github.com/rexxars/eventsource-parser/compare/v3.0.7...v3.0.8) (2026-04-19)

### Performance Improvements

- avoid O(N²) when a single SSE event spans many chunks ([#28](https://github.com/rexxars/eventsource-parser/issues/28)) ([4c41223](https://github.com/rexxars/eventsource-parser/commit/4c41223bcb5add8cf3511592f4ed0f222e81dff0))

## [3.0.7](https://github.com/rexxars/eventsource-parser/compare/v3.0.6...v3.0.7) (2026-04-17)

### Bug Fixes

- downgrade browserslist node.js declaration to node 18 ([50d3c2e](https://github.com/rexxars/eventsource-parser/commit/50d3c2ea4466c39d9e6ffed2d0f250351180321a))

### Performance Improvements

- ~3.75x faster parse via inline fast-paths and single-pass line processing ([2383efe](https://github.com/rexxars/eventsource-parser/commit/2383efe3fcdbfccad980b59a60539f245acb5950))

## [3.0.6](https://github.com/rexxars/eventsource-parser/compare/v3.0.5...v3.0.6) (2025-08-29)

### Bug Fixes

- reintroduce explicit support for node 18 ([d845cef](https://github.com/rexxars/eventsource-parser/commit/d845cef33eca3ce22423d8684b46b78ccb2cf42f))

## [3.0.5](https://github.com/rexxars/eventsource-parser/compare/v3.0.4...v3.0.5) (2025-08-18)

### Bug Fixes

- **types:** use exact optional property types ([a763097](https://github.com/rexxars/eventsource-parser/commit/a7630973185e8691df8180c1b2e0de9b4dcc9f7d))

## [3.0.4](https://github.com/rexxars/eventsource-parser/compare/v3.0.3...v3.0.4) (2025-08-18)

### Bug Fixes

- cr+lf spanning chunks emit two events instead of one ([85f4519](https://github.com/rexxars/eventsource-parser/commit/85f4519e264b4320a103effb85ed903ad86513a7)), closes [#17](https://github.com/rexxars/eventsource-parser/issues/17)

## [3.0.3](https://github.com/rexxars/eventsource-parser/compare/v3.0.2...v3.0.3) (2025-06-25)

### Bug Fixes

- reintroduce legacy exports for stream module ([6be2292](https://github.com/rexxars/eventsource-parser/commit/6be229233dbebe553c63fc263d6ae2886c70acee))

## [3.0.2](https://github.com/rexxars/eventsource-parser/compare/v3.0.1...v3.0.2) (2025-05-14)

### Bug Fixes

- drop legacy module export, use shared esm ([26ccc1c](https://github.com/rexxars/eventsource-parser/commit/26ccc1c9ae95aeebee8fc3417c6067608c656125))

## [3.0.1](https://github.com/rexxars/eventsource-parser/compare/v3.0.0...v3.0.1) (2025-03-27)

### Bug Fixes

- optimize `splitLines` function ([8952917](https://github.com/rexxars/eventsource-parser/commit/8952917a6f5b3d8c97175d00980538edc96b611d))
- throw helpful error if passing function to `createParser()` ([4cd3a44](https://github.com/rexxars/eventsource-parser/commit/4cd3a443f21c441be29e524637a3a603d4425a12))

## [3.0.0](https://github.com/rexxars/eventsource-parser/compare/v2.0.1...v3.0.0) (2024-10-19)

### ⚠ BREAKING CHANGES

- The parser now takes an object of callbacks instead of an `onParse` callback. This means you do not have to check the type of the event in the `onEvent` callback, but instead provide separate callbacks for each event type.
- The `ParsedEvent` type has been renamed to `EventSourceMessage` and the `type` attribute has been removed.
- The `EventSourceCallback` type has been removed in favor of the `ParserCallbacks` interface.
- The `ReconnectInterval` type has been removed in favor of providing the interval directly to the `onRetry` callback.

- The `ParseEvent` type has been removed in favor of providing separate callbacks for each event type.
- The parser has been rewritten to be more specification compliant. Certain _rare_ edge cases may now be handled differently. Mixed CRLF and LF line endings will now be handled correctly. `retry` fields now have to be completely valid integers to be parsed.

### Features

- provide `onError`, `onComment`, and `onRetry` callbacks ([#15](https://github.com/rexxars/eventsource-parser/issues/15)) ([c544729](https://github.com/rexxars/eventsource-parser/commit/c54472901ddf0674b38deb164013feade31d9869))

## [2.0.1](https://github.com/rexxars/eventsource-parser/compare/v2.0.0...v2.0.1) (2024-08-07)

### Bug Fixes

- include root-level legacy export in published files ([c814b4b](https://github.com/rexxars/eventsource-parser/commit/c814b4bc03fc0f72729a88a829c33e243c2c3cc8))

## [2.0.0](https://github.com/rexxars/eventsource-parser/compare/v1.1.2...v2.0.0) (2024-08-07)

### ⚠ BREAKING CHANGES

- BREAKING: minimum node.js version is now v18

### Bug Fixes

- BREAKING: minimum node.js version is now v18 ([d652333](https://github.com/rexxars/eventsource-parser/commit/d652333674e6e26ecd23e0b85cc83f57e06d894e))
- enable legacy exports ([b88e02c](https://github.com/rexxars/eventsource-parser/commit/b88e02cdfb3cf2e503eb9dc51e8115121fee7eea))

## [1.1.2](https://github.com/rexxars/eventsource-parser/compare/v1.1.1...v1.1.2) (2024-02-13)

### Bug Fixes

- add field `typesVersions` in package.json ([efcde97](https://github.com/rexxars/eventsource-parser/commit/efcde97173e02313f2702348088d319946a40859)), closes [#7](https://github.com/rexxars/eventsource-parser/issues/7)

## [1.1.1](https://github.com/rexxars/eventsource-parser/compare/v1.1.0...v1.1.1) (2023-09-20)

### Bug Fixes

- publish only source and dist folders ([af08bcb](https://github.com/rexxars/eventsource-parser/commit/af08bcb72cda660b0c34d7c2be5794b8d5f9a07e))

## [1.1.0](https://github.com/rexxars/eventsource-parser/compare/v1.0.0...v1.1.0) (2023-09-20)

### Features

- implement and expose `EventSourceParserStream` class ([aac9c6f](https://github.com/rexxars/eventsource-parser/commit/aac9c6f04dd082434baddbd808fd8df52f704506))

### Bug Fixes

- exclude pattern for tests ([04fc73e](https://github.com/rexxars/eventsource-parser/commit/04fc73e804361fc9e4f3922023a5845150d7ae37))

## [1.0.0](https://github.com/rexxars/eventsource-parser/compare/v0.1.0...v1.0.0) (2023-03-23)

### ⚠ BREAKING CHANGES

- improve ESM/CJS compatibility, require node 14 or higher

### Code Refactoring

- improve ESM/CJS compatibility, require node 14 or higher ([26d630e](https://github.com/rexxars/eventsource-parser/commit/26d630e9fc53d3a9e6952dff4b53289e48d1b092))
