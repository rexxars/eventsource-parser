---
'eventsource-parser': patch
---

Clear the current event's fields before calling `onId` and `onEvent` so they can't carry over
to the next event if either callback throws.
