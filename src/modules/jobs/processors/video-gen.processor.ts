import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_VIDEO_GEN } from '../../../queue/queue.constants';

export interface VideoGenJobData {
  projectId: string;
  sceneId: string;
  imageUrl: string;
  prompt: string;
  durationSeconds: number;
}

@Processor(QUEUE_VIDEO_GEN)
export class VideoGenProcessor extends WorkerHost {
  private readonly logger = new Logger(VideoGenProcessor.name);

  async process(job: Job<VideoGenJobData>): Promise<void> {
    const { projectId, sceneId, imageUrl, prompt, durationSeconds } = job.data;
    this.logger.log(`Generating video clip for scene ${sceneId} in project ${projectId}`);

    await job.updateProgress(10);
    // TODO: call Kling AI 1.6 image-to-video API
    // POST https://api.klingai.com/v1/videos/image2video
    await job.updateProgress(80);
    // TODO: poll for completion, download, upload to storage, update scene.video_url in DB
    await job.updateProgress(100);

    this.logger.log(`Video clip complete: ${sceneId} (${durationSeconds}s)`);
  }
}
