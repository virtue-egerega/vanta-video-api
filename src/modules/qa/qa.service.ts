import { Injectable } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ConfigService } from '@nestjs/config';
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { Database } from '../../db';
import { characters, dialogueLines, projects, scenes } from '../../db/schema';

export interface QaIssue {
  sceneId?: string;
  field: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

export interface QaFeedback {
  projectId: string;
  issues: QaIssue[];
  suggestions: string[];
  approved: boolean;
}

@Injectable()
export class QaService {
  private readonly anthropic: Anthropic;

  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly config: ConfigService,
  ) {
    this.anthropic = new Anthropic({
      apiKey: config.getOrThrow<string>('anthropic.apiKey'),
    });
  }

  async review(userId: string, projectId: string): Promise<QaFeedback> {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));

    if (!project) throw new Error('Project not found');

    const projectScenes = await this.db
      .select()
      .from(scenes)
      .where(eq(scenes.projectId, projectId))
      .orderBy(asc(scenes.orderIndex));

    const projectCharacters = await this.db
      .select()
      .from(characters)
      .where(eq(characters.projectId, projectId));

    const allLines =
      projectScenes.length > 0
        ? await this.db
            .select({ line: dialogueLines, character: characters })
            .from(dialogueLines)
            .leftJoin(characters, eq(characters.id, dialogueLines.characterId))
            .where(inArray(dialogueLines.sceneId, projectScenes.map((s) => s.id)))
            .orderBy(asc(dialogueLines.orderIndex))
        : [];

    const scenesWithDialogue = projectScenes.map((scene) => ({
      ...scene,
      dialogueLines: allLines
        .filter(({ line }) => line.sceneId === scene.id)
        .map(({ line, character }) => ({ ...line, character })),
    }));

    const message = await this.anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: this.buildPrompt(project, scenesWithDialogue, projectCharacters),
        },
      ],
    });

    const text =
      message.content[0].type === 'text' ? message.content[0].text : '';
    return this.parseResponse(projectId, text);
  }

  private buildPrompt(
    project: Record<string, unknown>,
    projectScenes: Record<string, unknown>[],
    projectCharacters: Record<string, unknown>[],
  ): string {
    return `You are a cinematic production reviewer for an AI video generation platform.

Review this production template and return a JSON object identifying issues that would prevent high-quality video generation.

PROJECT:
${JSON.stringify({ title: project['title'], synopsis: project['synopsis'], genre: project['genre'] }, null, 2)}

CHARACTERS (${projectCharacters.length}):
${JSON.stringify(projectCharacters.map((c) => ({ name: c['name'], appearance: c['appearance'], voiceId: c['voiceId'], voiceProvider: c['voiceProvider'] })), null, 2)}

SCENES (${projectScenes.length}):
${JSON.stringify(projectScenes.map((s) => ({ id: s['id'], title: s['title'], setting: s['setting'], mood: s['mood'], cameraDirections: s['cameraDirections'], durationSeconds: s['durationSeconds'], dialogueLines: s['dialogueLines'] })), null, 2)}

Respond with ONLY this JSON (no markdown, no extra text):
{
  "issues": [{"sceneId": "uuid or null", "field": "field name", "message": "what is wrong", "severity": "error|warning|info"}],
  "suggestions": ["suggestion 1"],
  "approved": true
}

Flag: missing character appearance descriptions, dialogue lines with no voice assigned, scenes over 30 seconds, vague or missing setting/mood, missing camera directions for action scenes.`;
  }

  private parseResponse(projectId: string, text: string): QaFeedback {
    try {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as {
          issues: QaIssue[];
          suggestions: string[];
          approved: boolean;
        };
        return { projectId, ...parsed };
      }
    } catch {
      // fall through
    }
    return { projectId, issues: [], suggestions: [text], approved: false };
  }
}
