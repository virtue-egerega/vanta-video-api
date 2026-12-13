# Vanta Video — Product Requirements Document

> Version 1.0 · December 2026

---

## 1. Product Overview

Users are the creative directors. They write every scene, every character, every line of dialogue. AI is the production crew — it checks their work for gaps, generates images, animates scenes, voices characters, and assembles the final film.

**What it produces:** a downloadable MP4 — cinematic video, scene by scene, with visually consistent characters and character-specific voices, generated entirely from the user's written blueprint.

**Target users:** storytellers, indie creators, and content makers who have a story to tell but no film crew or animation studio. The platform replaces production, not creativity.

**Core design principle:** Claude never rewrites or improves the user's story. It only asks for the technical production information it needs to generate well — a missing setting description, an unspecified time of day. The user's words, choices, and voice stay intact throughout.

---

## 2. Core User Flow (MVP 1)

1. **Create project** — title, genre, visual style (e.g. "cyberpunk anime"), tone
2. **Add characters** — name, physical appearance, personality, voice type preference; one card per character
3. **Write scenes** — one scene card per scene: setting, time of day, mood, characters present, action description, dialogue (lines attributed to characters)
4. **Submit for QA** — Claude reviews the template and surfaces up to 5 clarifying questions (missing setting detail, inconsistent character description across scenes, unattributed dialogue). One round only.
5. **Answer questions** — user addresses or skips each. Answers are merged back into the template.
6. **Assign voices** — user browses the ElevenLabs voice library per character, previews a voice using one of their own dialogue lines, and confirms. Voice ID saved to character record.
7. **Approve character references** — Flux generates 3–4 reference image variants per character. User picks one per character. That image is locked as the visual identity for every scene.
8. **Pipeline runs (async, parallelised)**
   - Scene images generated in parallel (Flux.1 Pro + IP-Adapter character conditioning)
   - Video clips generated per scene (Kling AI, image-to-video with character references)
   - Dialogue audio generated per character line (ElevenLabs, timed per line)
9. **Review scenes** — user previews each scene image and video clip. Can regenerate individual scenes without restarting the whole pipeline.
10. **Assembly** — FFmpeg stitches video clips, mixes dialogue audio at correct timestamps, encodes final MP4.
11. **Download** — user gets a signed download URL for the finished film.

---

## 3. MVP 1 — Scope

### In

- Production template (project, characters, scenes, dialogue)
- Claude QA review (1 round, max 5 questions)
- Character image generation from text description (Flux.1 Pro via fal.ai)
- IP-Adapter character consistency across all scenes
- Scene image generation in parallel
- Video generation per scene (Kling AI 1.6)
- Character voice assignment (ElevenLabs voice library browser)
- Dialogue audio generation per line, per character
- FFmpeg assembly — video stitch + audio mix
- MP4 download via signed URL
- Per-scene job progress (SSE stream: queued / generating / done / failed)
- Per-scene regeneration without full pipeline restart
- Credits system (reserve on job start, confirm on completion, release on failure)

### Out of MVP 1

- Character photo / image upload → AI adaptation (MVP 2)
- Background music (MVP 2)
- Sound effects (MVP 2)
- Auto-generated subtitles (MVP 2)
- Voice cloning from audio sample (MVP 2)
- Story sharing / public gallery (MVP 2)
- Collaboration / multi-user editing
- Mobile app
- Scene re-ordering after generation

---

## 4. MVP 2 — Next Layer

- **Character photo upload → AI adaptation.** User uploads a photo, drawing, or character reference. InstantID extracts face identity; Flux Redux re-renders it in the story's visual style. User approves before it is locked as the character reference.
- **Background music.** Suno API generates a story theme (60–90 s loop) and scene-specific variations, prompted by Claude from the story's genre and tone. Mixed at −18 dB under dialogue.
- **Sound effects.** ElevenLabs SFX generates ambient and event sounds per scene.
- **Auto-subtitles.** Whisper transcribes the final mixed audio track; subtitles burned in or delivered as an SRT file.
- **Voice cloning.** User uploads a 30–60 s audio sample; ElevenLabs creates a cloned voice. Premium feature.
- **Scene title cards and transitions.** Remotion renders inter-scene title cards, fade-to-black transitions, and opening/closing credits.
- **Story sharing.** Public or unlisted story gallery; shareable in-browser link.
- **Story templates library.** Pre-built scene structures (3-act drama, two-character dialogue, action montage) users remix rather than start from blank.

---

## 5. Technical Stack

### Recommended Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Frontend | Next.js 15 (App Router) + TypeScript | Full-stack, SSR, native SSE for job progress |
| Backend API | Node.js + Hono | Lightweight framework, TypeScript-first |
| Database + Auth | Supabase (PostgreSQL) | Auth, DB, storage, realtime — one service |
| File Storage | Cloudflare R2 | S3-compatible, zero egress fees |
| Job Queue | BullMQ + Redis | Retry, dead-letter, Bull Board admin UI |
| Video Assembly | Python FFmpeg worker | More control over complex filter graphs |
| Story / QA AI | Claude claude-sonnet-4-6 (Anthropic) | QA review + prompt generation |
| Image Generation | Flux.1 Pro via fal.ai | $0.05/image; IP-Adapter available |
| Video Generation | Kling AI 1.6 | Best quality/cost; native character reference |
| Voices | ElevenLabs | Best quality; large library |
| Background Music | Suno API | MVP 2 |
| Payments | Stripe | Credits purchase + webhooks |

### Monorepo Structure

```
vanta-video-api/
  apps/
    web/          ← Next.js frontend
    api/          ← Node.js + Hono backend
    worker/       ← Python FFmpeg assembly worker
  packages/
    db/           ← Supabase schema + generated types
    queue/        ← BullMQ job definitions + types
    shared/       ← shared TypeScript types
  docs/
    PRD.md        ← this file
    TASKS.md      ← build task checklist
```

### Key API Costs (per 10-scene story)

| Service | Unit cost | 10-scene estimate |
| --- | --- | --- |
| Flux.1 Pro (images) | $0.05 / image | ~$1.50 (chars + scenes) |
| Kling AI 1.6 (video) | ~$0.14 / 5 s clip | ~$1.40 |
| ElevenLabs TTS | ~$0.01 / 1k chars | ~$0.10 |
| **Base total** | | **~$3.00** |
| **With retries + previews (3×)** | | **~$9.00** |

Design the credits system around the worst-case number.

---

## 6. Data Model

### Core tables (Supabase / PostgreSQL)

```sql
projects         (id, user_id, title, genre, visual_style, tone, status, created_at)
characters       (id, project_id, name, appearance, personality, voice_type, voice_id, reference_image_url)
scenes           (id, project_id, order, title, setting, time_of_day, mood, action_description, status)
scene_characters (scene_id, character_id)
dialogue_lines   (id, scene_id, character_id, line, order, audio_url, duration_ms)
jobs             (id, project_id, scene_id, type, status, attempts, error, created_at, updated_at)
user_credits     (user_id, balance, updated_at)
credit_transactions (id, user_id, delta, reason, job_id, created_at)
```

### Job types

```
character_image_gen   → generates reference images for one character
scene_image_gen       → generates keyframe image for one scene
video_gen             → generates video clip for one scene
audio_gen             → generates dialogue audio for one scene
assembly              → stitches final MP4
```

---

## 7. Architecture — Key Decisions

### Character consistency strategy

IP-Adapter on fal.ai for image generation + Kling subject-reference for video generation. Same locked reference image passed to both.

### Dialogue timing

ElevenLabs returns `duration_ms` per generated audio file. FFmpeg uses cumulative offsets per scene to place each line. 0.3 s natural pause between lines.

### Progress UX

SSE stream from `GET /api/projects/:id/progress`. Each event: `{ scene_id, job_type, status, percent }`. Frontend renders per-scene status cards. Users who see progress wait; users who see nothing abandon.

### Cost control

- BullMQ concurrency capped at 5 video jobs per user at any time
- Credits reserved on job start, confirmed on success, released on failure
- Per-generation cost shown to user before they confirm pipeline start

---

*See [TASKS.md](./TASKS.md) for the full build checklist.*
