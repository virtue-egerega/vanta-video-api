import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq } from 'drizzle-orm';
import type { Database } from '../../db';
import { characters, dialogueLines, scenes } from '../../db/schema';
import { ProjectsService } from '../projects/projects.service';
import { CreateSceneDto } from './dto/create-scene.dto';
import { UpdateSceneDto } from './dto/update-scene.dto';

@Injectable()
export class ScenesService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly projects: ProjectsService,
  ) {}

  async create(userId: string, projectId: string, dto: CreateSceneDto) {
    await this.projects.findOne(userId, projectId);
    const [scene] = await this.db
      .insert(scenes)
      .values({ projectId, ...dto })
      .returning();
    return scene;
  }

  async findAll(userId: string, projectId: string) {
    await this.projects.findOne(userId, projectId);
    return this.db
      .select()
      .from(scenes)
      .where(eq(scenes.projectId, projectId))
      .orderBy(asc(scenes.orderIndex));
  }

  async findOne(userId: string, projectId: string, sceneId: string) {
    await this.projects.findOne(userId, projectId);
    const [scene] = await this.db
      .select()
      .from(scenes)
      .where(and(eq(scenes.id, sceneId), eq(scenes.projectId, projectId)));
    if (!scene) throw new NotFoundException('Scene not found');

    const lines = await this.db
      .select({ line: dialogueLines, character: characters })
      .from(dialogueLines)
      .leftJoin(characters, eq(characters.id, dialogueLines.characterId))
      .where(eq(dialogueLines.sceneId, sceneId))
      .orderBy(asc(dialogueLines.orderIndex));

    return {
      ...scene,
      dialogueLines: lines.map(({ line, character }) => ({ ...line, character })),
    };
  }

  async update(
    userId: string,
    projectId: string,
    sceneId: string,
    dto: UpdateSceneDto,
  ) {
    await this.projects.findOne(userId, projectId);
    const [updated] = await this.db
      .update(scenes)
      .set({ ...dto, updatedAt: new Date() })
      .where(and(eq(scenes.id, sceneId), eq(scenes.projectId, projectId)))
      .returning();
    if (!updated) throw new NotFoundException('Scene not found');
    return updated;
  }

  async remove(userId: string, projectId: string, sceneId: string) {
    await this.projects.findOne(userId, projectId);
    const [removed] = await this.db
      .delete(scenes)
      .where(and(eq(scenes.id, sceneId), eq(scenes.projectId, projectId)))
      .returning();
    if (!removed) throw new NotFoundException('Scene not found');
  }
}
