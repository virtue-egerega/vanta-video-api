import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_ASSEMBLY } from '../../../queue/queue.constants';

export interface AssemblyJobData {
  projectId: string;
  scenes: Array<{
    id: string;
    videoUrl: string;
    audioUrls: string[];
    orderIndex: number;
  }>;
}

@Processor(QUEUE_ASSEMBLY)
export class AssemblyProcessor extends WorkerHost {
  private readonly logger = new Logger(AssemblyProcessor.name);

  async process(job: Job<AssemblyJobData>): Promise<void> {
    const { projectId, scenes } = job.data;
    this.logger.log(
      `Assembling final video for project ${projectId} — ${scenes.length} scenes`,
    );

    await job.updateProgress(10);
    // TODO: call Python FFmpeg worker via HTTP or queue
    // Worker merges audio onto each video clip, then concatenates all clips → final.mp4
    await job.updateProgress(80);
    // TODO: upload final.mp4 to storage, update project.video_url and status='complete'
    await job.updateProgress(100);

    this.logger.log(`Assembly complete for project ${projectId}`);
  }
}
