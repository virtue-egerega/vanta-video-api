import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq, sql } from 'drizzle-orm';
import type { Database } from '../../db';
import { pipelineJobs } from '../../db/schema';

export type CreditOperation = typeof pipelineJobs.$inferSelect['stage'];

const CREDIT_COSTS: Record<CreditOperation, number> = {
  character_image: 1,
  scene_image: 1,
  video_gen: 5,
  audio_gen: 1,
  assembly: 2,
};

@Injectable()
export class CreditsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  getCost(operation: CreditOperation): number {
    return CREDIT_COSTS[operation];
  }
}
