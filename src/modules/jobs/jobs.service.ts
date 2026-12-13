import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { JobProgress } from 'bullmq';
import { Queue, QueueEvents } from 'bullmq';
import { Observable, Subject } from 'rxjs';
import { finalize } from 'rxjs/operators';
import {
  QUEUE_ASSEMBLY,
  QUEUE_AUDIO_GEN,
  QUEUE_CHARACTER_IMAGE,
  QUEUE_SCENE_IMAGE,
  QUEUE_VIDEO_GEN,
} from '../../queue/queue.constants';
import { AssemblyJobData } from './processors/assembly.processor';
import { AudioGenJobData } from './processors/audio-gen.processor';
import { CharacterImageJobData } from './processors/character-image.processor';
import { SceneImageJobData } from './processors/scene-image.processor';
import { VideoGenJobData } from './processors/video-gen.processor';

export interface JobProgressEvent {
  jobId: string;
  queue: string;
  progress: number;
  status: 'active' | 'completed' | 'failed';
  error?: string;
}

@Injectable()
export class JobsService {
  private readonly redisConnection: { host: string; port: number; password?: string };

  constructor(
    @InjectQueue(QUEUE_CHARACTER_IMAGE)
    private readonly characterImageQueue: Queue,
    @InjectQueue(QUEUE_SCENE_IMAGE)
    private readonly sceneImageQueue: Queue,
    @InjectQueue(QUEUE_VIDEO_GEN)
    private readonly videoGenQueue: Queue,
    @InjectQueue(QUEUE_AUDIO_GEN)
    private readonly audioGenQueue: Queue,
    @InjectQueue(QUEUE_ASSEMBLY)
    private readonly assemblyQueue: Queue,
    private readonly config: ConfigService,
  ) {
    this.redisConnection = {
      host: config.getOrThrow<string>('redis.host'),
      port: config.getOrThrow<number>('redis.port'),
      password: config.get<string>('redis.password'),
    };
  }

  async enqueueCharacterImage(data: CharacterImageJobData) {
    return this.characterImageQueue.add('generate', data);
  }

  async enqueueSceneImage(data: SceneImageJobData) {
    return this.sceneImageQueue.add('generate', data);
  }

  async enqueueVideoGen(data: VideoGenJobData) {
    return this.videoGenQueue.add('generate', data);
  }

  async enqueueAudioGen(data: AudioGenJobData) {
    return this.audioGenQueue.add('generate', data);
  }

  async enqueueAssembly(data: AssemblyJobData) {
    return this.assemblyQueue.add('assemble', data);
  }

  watchProjectProgress(_projectId: string): Observable<MessageEvent> {
    const subject = new Subject<MessageEvent>();

    const queueNames = [
      QUEUE_CHARACTER_IMAGE,
      QUEUE_SCENE_IMAGE,
      QUEUE_VIDEO_GEN,
      QUEUE_AUDIO_GEN,
      QUEUE_ASSEMBLY,
    ];

    const listeners = queueNames.map((name) => {
      const events = new QueueEvents(name, { connection: this.redisConnection });

      const onProgress = ({ jobId, data }: { jobId: string; data: JobProgress }) => {
        const pct = typeof data === 'number' ? data : 0;
        subject.next({
          data: { jobId, queue: name, progress: pct, status: 'active' } satisfies JobProgressEvent,
        } as MessageEvent);
      };

      const onCompleted = ({ jobId }: { jobId: string }) => {
        subject.next({
          data: { jobId, queue: name, progress: 100, status: 'completed' } satisfies JobProgressEvent,
        } as MessageEvent);
      };

      const onFailed = ({ jobId, failedReason }: { jobId: string; failedReason: string }) => {
        subject.next({
          data: { jobId, queue: name, progress: 0, status: 'failed', error: failedReason } satisfies JobProgressEvent,
        } as MessageEvent);
      };

      events.on('progress', onProgress);
      events.on('completed', onCompleted);
      events.on('failed', onFailed);

      return {
        cleanup: () => {
          void events.close();
        },
      };
    });

    return subject.asObservable().pipe(
      finalize(() => listeners.forEach((l) => l.cleanup())),
    );
  }
}
