# Foundation

Setup before anything else touches the pipeline.

- [ ] Monorepo scaffold: Next.js 15 + Node.js Hono API + Python FFmpeg worker
- [ ] Supabase: schema (projects, characters, scenes, dialogue, jobs, credits), auth, storage buckets
- [ ] Redis + BullMQ setup + Bull Board admin UI at `/admin/queues`
- [ ] Cloudflare R2 integration + signed URL generation utility
- [ ] Environment config: `.env.example`, secrets management, CI env vars
