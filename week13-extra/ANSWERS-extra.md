# Week 12 — Extra

## 1. Why 202 Accepted?

202 Accepted means the API has accepted the job for processing, not that it has finished successfully. Waiting for printing to finish could cause a slow response or a timeout, especially if the printer jams.

## 2. Why load after connecting and compare versions?

If the list loads before the stream connects, the page could miss a job being created, updated or removed in between. Loading after connection reduces this gap. Comparing versions prevents an older job from the list response from overwriting a newer SSE update.

## 3. Why SSE instead of WebSockets?

SSE is enough because only the server needs to push job updates, while the browser can use normal HTTP requests to submit or cancel jobs. I would switch to WebSockets for a feature requiring frequent two-way communication, such as interactive printer control.

## 4. Why exponential backoff?

Immediate retries from 200 jobs could overload a mail server that is already down. Exponential backoff gives the server more time to recover and reduces retry pressure. Random jitter can also spread retries out so they do not all happen together.

## 5. What happens after an API restart?

If waiting jobs are stored only in memory, they are lost when the API restarts. A persistent queue such as BullMQ with Redis can retain waiting jobs across API restarts if Redis persistence is configured. Workers can resume processing, but the application should still guard against duplicate processing.
