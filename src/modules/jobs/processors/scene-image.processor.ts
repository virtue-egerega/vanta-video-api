import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_SCENE_IMAGE } from '../../../queue/queue.constants';

export interface SceneImageJobData {
  projectId: string;
  sceneId: string;
  prompt: string;
  characterIds: string[];
}

@Processor(QUEUE_SCENE_IMAGE)
export class SceneImageProcessor extends WorkerHost {
  private readonly logger = new Logger(SceneImageProcessor.name);

  async process(job: Job<SceneImageJobData>): Promise<void> {
    const { projectId, sceneId, prompt } = job.data;
    this.logger.log(`Generating image for scene ${sceneId} in project ${projectId}`);

    await job.updateProgress(10);
    // TODO: call fal.ai Flux.1 Pro with character reference images
    await job.updateProgress(80);
    // TODO: upload result to storage, update scene.image_url in DB
    await job.updateProgress(100);

    this.logger.log(`Scene image complete: ${sceneId}`);
  }
}
