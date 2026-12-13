import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq } from 'drizzle-orm';
import type { Database } from '../../db';
import { projects } from '../../db/schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async create(userId: string, dto: CreateProjectDto) {
    const [project] = await this.db
      .insert(projects)
      .values({ userId, ...dto })
      .returning();
    return project;
  }

  async findAll(userId: string) {
    return this.db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.createdAt));
  }

  async findOne(userId: string, projectId: string) {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .limit(1);
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async update(userId: string, projectId: string, dto: UpdateProjectDto) {
    const [updated] = await this.db
      .update(projects)
      .set({ ...dto, updatedAt: new Date() })
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .returning();
    if (!updated) throw new NotFoundException('Project not found');
    return updated;
  }

  async remove(userId: string, projectId: string) {
    const [removed] = await this.db
      .delete(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .returning();
    if (!removed) throw new NotFoundException('Project not found');
  }
}
