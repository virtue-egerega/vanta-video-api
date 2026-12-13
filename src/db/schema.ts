import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

// ─── Enums ────────────────────────────────────────────────────────────────────

export const projectStatusEnum = pgEnum('project_status', [
  'draft',
  'queued',
  'generating',
  'complete',
  'failed',
]);

export const sceneStatusEnum = pgEnum('scene_status', [
  'draft',
  'queued',
  'image_generating',
  'image_done',
  'video_generating',
  'video_done',
  'failed',
]);

export const pipelineStageEnum = pgEnum('pipeline_stage', [
  'character_image',
  'scene_image',
  'video_gen',
  'audio_gen',
  'assembly',
]);

export const jobStatusEnum = pgEnum('job_status', [
  'pending',
  'active',
  'completed',
  'failed',
]);

// ─── Projects ─────────────────────────────────────────────────────────────────

export const projects = pgTable('projects', {
  id:        uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId:    text('user_id').notNull(),                                                    // FK to users — added with auth
  title:     text('title').notNull(),
  synopsis:  text('synopsis'),
  genre:     text('genre'),
  status:    projectStatusEnum('status').notNull().default('draft'),
  videoUrl:  text('video_url'),                                                            // final assembled MP4 (S3 key)
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Characters ───────────────────────────────────────────────────────────────

export const characters = pgTable('characters', {
  id:                 uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  projectId:          uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  name:               text('name').notNull(),
  description:        text('description'),
  appearance:         text('appearance'),                                                  // visual detail fed into image prompt
  personality:        text('personality'),
  imagePrompt:        text('image_prompt'),                                                // exact prompt sent to fal.ai
  imageUrl:           text('image_url'),                                                   // S3 key of generated reference image
  voiceId:            text('voice_id'),                                                    // provider's voice identifier
  voiceProvider:      text('voice_provider').default('elevenlabs'),                        // 'elevenlabs' | 'openai' | 'cartesia'
  createdAt:          timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:          timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('characters_project_id_idx').on(t.projectId),
]);

// ─── Scenes ───────────────────────────────────────────────────────────────────

export const scenes = pgTable('scenes', {
  id:               uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  projectId:        uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  orderIndex:       integer('order_index').notNull(),
  title:            text('title').notNull(),
  description:      text('description'),
  setting:          text('setting'),
  mood:             text('mood'),
  cameraDirections: text('camera_directions'),
  durationSeconds:  integer('duration_seconds').notNull().default(5),
  imagePrompt:      text('image_prompt'),                                                  // prompt for Flux.1 scene keyframe
  imageUrl:         text('image_url'),                                                     // S3 key of scene keyframe
  videoPrompt:      text('video_prompt'),                                                  // motion prompt for Kling
  videoUrl:         text('video_url'),                                                     // S3 key of silent clip
  status:           sceneStatusEnum('status').notNull().default('draft'),
  createdAt:        timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:        timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('scenes_project_order_idx').on(t.projectId, t.orderIndex),
]);

// ─── Dialogue Lines ───────────────────────────────────────────────────────────

export const dialogueLines = pgTable('dialogue_lines', {
  id:          uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  sceneId:     uuid('scene_id').notNull().references(() => scenes.id, { onDelete: 'cascade' }),
  characterId: uuid('character_id').references(() => characters.id, { onDelete: 'set null' }),
  orderIndex:  integer('order_index').notNull(),
  text:        text('text').notNull(),
  direction:   text('direction'),                                                          // acting direction e.g. "softly, turning away"
  audioUrl:    text('audio_url'),                                                          // S3 key of ElevenLabs TTS output
  createdAt:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('dialogue_lines_scene_order_idx').on(t.sceneId, t.orderIndex),
]);

// ─── Pipeline Jobs ────────────────────────────────────────────────────────────
// Mirrors BullMQ state in the DB so the client can poll progress
// without holding an SSE connection open.

export const pipelineJobs = pgTable('pipeline_jobs', {
  id:        uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  bullJobId: text('bull_job_id'),
  stage:     pipelineStageEnum('stage').notNull(),
  entityId:  uuid('entity_id'),                                                            // character_id or scene_id; null for assembly
  status:    jobStatusEnum('status').notNull().default('pending'),
  progress:  integer('progress').notNull().default(0),
  error:     text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('pipeline_jobs_project_idx').on(t.projectId, t.stage),
]);

// ─── Types ────────────────────────────────────────────────────────────────────

export type Project      = typeof projects.$inferSelect;
export type NewProject   = typeof projects.$inferInsert;

export type Character    = typeof characters.$inferSelect;
export type NewCharacter = typeof characters.$inferInsert;

export type Scene        = typeof scenes.$inferSelect;
export type NewScene     = typeof scenes.$inferInsert;

export type DialogueLine    = typeof dialogueLines.$inferSelect;
export type NewDialogueLine = typeof dialogueLines.$inferInsert;

export type PipelineJob    = typeof pipelineJobs.$inferSelect;
export type NewPipelineJob = typeof pipelineJobs.$inferInsert;
