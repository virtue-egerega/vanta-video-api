import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq } from 'drizzle-orm';
import type { Database } from '../../db';
import { characters } from '../../db/schema';
import { ProjectsService } from '../projects/projects.service';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';

@Injectable()
export class CharactersService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly projects: ProjectsService,
  ) {}

  async create(userId: string, projectId: string, dto: CreateCharacterDto) {
    await this.projects.findOne(userId, projectId);
    const [character] = await this.db
      .insert(characters)
      .values({ projectId, ...dto })
      .returning();
    return character;
  }

  async findAll(userId: string, projectId: string) {
    await this.projects.findOne(userId, projectId);
    return this.db
      .select()
      .from(characters)
      .where(eq(characters.projectId, projectId))
      .orderBy(asc(characters.createdAt));
  }

  async findOne(userId: string, projectId: string, characterId: string) {
    await this.projects.findOne(userId, projectId);
    const [character] = await this.db
      .select()
      .from(characters)
      .where(and(eq(characters.id, characterId), eq(characters.projectId, projectId)))
      .limit(1);
    if (!character) throw new NotFoundException('Character not found');
    return character;
  }

  async update(
    userId: string,
    projectId: string,
    characterId: string,
    dto: UpdateCharacterDto,
  ) {
    await this.projects.findOne(userId, projectId);
    const [updated] = await this.db
      .update(characters)
      .set({ ...dto, updatedAt: new Date() })
      .where(and(eq(characters.id, characterId), eq(characters.projectId, projectId)))
      .returning();
    if (!updated) throw new NotFoundException('Character not found');
    return updated;
  }

  async remove(userId: string, projectId: string, characterId: string) {
    await this.projects.findOne(userId, projectId);
    const [removed] = await this.db
      .delete(characters)
      .where(and(eq(characters.id, characterId), eq(characters.projectId, projectId)))
      .returning();
    if (!removed) throw new NotFoundException('Character not found');
  }
}
