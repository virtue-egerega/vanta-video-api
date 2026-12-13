import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq } from 'drizzle-orm';
import type { Database } from '../../db';
import { characters, dialogueLines } from '../../db/schema';
import { ScenesService } from '../scenes/scenes.service';
import { CreateDialogueLineDto } from './dto/create-dialogue-line.dto';

@Injectable()
export class DialogueService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly scenes: ScenesService,
  ) {}

  async create(
    userId: string,
    projectId: string,
    sceneId: string,
    dto: CreateDialogueLineDto,
  ) {
    await this.scenes.findOne(userId, projectId, sceneId);
    const [line] = await this.db
      .insert(dialogueLines)
      .values({ sceneId, ...dto })
      .returning();
    return line;
  }

  async findAll(userId: string, projectId: string, sceneId: string) {
    await this.scenes.findOne(userId, projectId, sceneId);
    const rows = await this.db
      .select({ line: dialogueLines, character: characters })
      .from(dialogueLines)
      .leftJoin(characters, eq(characters.id, dialogueLines.characterId))
      .where(eq(dialogueLines.sceneId, sceneId))
      .orderBy(asc(dialogueLines.orderIndex));
    return rows.map(({ line, character }) => ({ ...line, character }));
  }

  async remove(
    userId: string,
    projectId: string,
    sceneId: string,
    lineId: string,
  ) {
    await this.scenes.findOne(userId, projectId, sceneId);
    const [removed] = await this.db
      .delete(dialogueLines)
      .where(and(eq(dialogueLines.id, lineId), eq(dialogueLines.sceneId, sceneId)))
      .returning();
    if (!removed) throw new NotFoundException('Dialogue line not found');
  }
}
