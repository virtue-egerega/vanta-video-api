# Reliability

Failure handling so a broken scene doesn't kill the whole story.

- [ ] Job retry with exponential backoff (max 3 retries per job)
- [ ] Dead-letter queue: mark job as permanently failed, notify user in UI
- [ ] Per-scene manual retry from review UI without restarting full pipeline
