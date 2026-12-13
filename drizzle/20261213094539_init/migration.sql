CREATE TYPE "job_status" AS ENUM('pending', 'active', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "pipeline_stage" AS ENUM('character_image', 'scene_image', 'video_gen', 'audio_gen', 'assembly');--> statement-breakpoint
CREATE TYPE "project_status" AS ENUM('draft', 'queued', 'generating', 'complete', 'failed');--> statement-breakpoint
CREATE TYPE "scene_status" AS ENUM('draft', 'queued', 'image_generating', 'image_done', 'video_generating', 'video_done', 'failed');--> statement-breakpoint
CREATE TABLE "characters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"project_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"appearance" text,
	"personality" text,
	"image_prompt" text,
	"image_url" text,
	"voice_id" text,
	"voice_provider" text DEFAULT 'elevenlabs',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dialogue_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"scene_id" uuid NOT NULL,
	"character_id" uuid,
	"order_index" integer NOT NULL,
	"text" text NOT NULL,
	"direction" text,
	"audio_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pipeline_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"project_id" uuid NOT NULL,
	"bull_job_id" text,
	"stage" "pipeline_stage" NOT NULL,
	"entity_id" uuid,
	"status" "job_status" DEFAULT 'pending'::"job_status" NOT NULL,
	"progress" integer DEFAULT 0 NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"synopsis" text,
	"genre" text,
	"status" "project_status" DEFAULT 'draft'::"project_status" NOT NULL,
	"video_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scenes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"project_id" uuid NOT NULL,
	"order_index" integer NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"setting" text,
	"mood" text,
	"camera_directions" text,
	"duration_seconds" integer DEFAULT 5 NOT NULL,
	"image_prompt" text,
	"image_url" text,
	"video_prompt" text,
	"video_url" text,
	"status" "scene_status" DEFAULT 'draft'::"scene_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "characters_project_id_idx" ON "characters" ("project_id");--> statement-breakpoint
CREATE INDEX "dialogue_lines_scene_order_idx" ON "dialogue_lines" ("scene_id","order_index");--> statement-breakpoint
CREATE INDEX "pipeline_jobs_project_idx" ON "pipeline_jobs" ("project_id","stage");--> statement-breakpoint
CREATE INDEX "scenes_project_order_idx" ON "scenes" ("project_id","order_index");--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "dialogue_lines" ADD CONSTRAINT "dialogue_lines_scene_id_scenes_id_fkey" FOREIGN KEY ("scene_id") REFERENCES "scenes"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "dialogue_lines" ADD CONSTRAINT "dialogue_lines_character_id_characters_id_fkey" FOREIGN KEY ("character_id") REFERENCES "characters"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "pipeline_jobs" ADD CONSTRAINT "pipeline_jobs_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "scenes" ADD CONSTRAINT "scenes_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;