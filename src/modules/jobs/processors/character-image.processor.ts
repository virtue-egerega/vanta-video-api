import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_CHARACTER_IMAGE } from '../../../queue/queue.constants';

export interface CharacterImageJobData {
  projectId: string;
  characterId: string;
  prompt: string;
}

@Processor(QUEUE_CHARACTER_IMAGE)
export class CharacterImageProcessor extends WorkerHost {
  private readonly logger = new Logger(CharacterImageProcessor.name);

  async process(job: Job<CharacterImageJobData>): Promise<void> {
    const { projectId, characterId, prompt } = job.data;
    this.logger.log(`Generating image for character ${characterId} in project ${projectId}`);

    await job.updateProgress(10);
    // TODO: call fal.ai Flux.1 Pro with IP-Adapter for character consistency
    // const imageUrl = await falClient.run('fal-ai/flux-pro', { prompt, ... });
    await job.updateProgress(80);
    // TODO: upload result to storage, update character.image_url in DB
    await job.updateProgress(100);

    this.logger.log(`Character image complete: ${characterId}`);
  }
}
