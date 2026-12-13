import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import {
  QUEUE_ASSEMBLY,
  QUEUE_AUDIO_GEN,
  QUEUE_CHARACTER_IMAGE,
  QUEUE_SCENE_IMAGE,
  QUEUE_VIDEO_GEN,
} from '../../queue/queue.constants';
import { AssemblyProcessor } from './processors/assembly.processor';
import { AudioGenProcessor } from './processors/audio-gen.processor';
import { CharacterImageProcessor } from './processors/character-image.processor';
import { SceneImageProcessor } from './processors/scene-image.processor';
import { VideoGenProcessor } from './processors/video-gen.processor';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_CHARACTER_IMAGE },
      { name: QUEUE_SCENE_IMAGE },
      { name: QUEUE_VIDEO_GEN },
      { name: QUEUE_AUDIO_GEN },
      { name: QUEUE_ASSEMBLY },
    ),
  ],
  controllers: [JobsController],
  providers: [
    JobsService,
    CharacterImageProcessor,
    SceneImageProcessor,
    VideoGenProcessor,
    AudioGenProcessor,
    AssemblyProcessor,
  ],
  exports: [JobsService],
})
export class JobsModule {}
