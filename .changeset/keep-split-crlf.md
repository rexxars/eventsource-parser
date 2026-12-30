---
'eventsource-parser': patch
---

Keep an SSE event intact when a callback throws between the CR and LF of a line ending and parsing resumes with the next chunk.
