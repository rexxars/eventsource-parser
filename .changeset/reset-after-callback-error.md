---
'eventsource-parser': patch
---

Clear the previous stream's buffered fields even if a callback throws while `reset({consume: true})` consumes the last line.
