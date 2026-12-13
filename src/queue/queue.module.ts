import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  QUEUE_ASSEMBLY,
  QUEUE_AUDIO_GEN,
  QUEUE_CHARACTER_IMAGE,
  QUEUE_SCENE_IMAGE,
  QUEUE_VIDEO_GEN,
} from './queue.constants';

@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.getOrThrow<string>('redis.host'),
          port: config.getOrThrow<number>('redis.port'),
          password: config.get<string>('redis.password'),
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue(
      { name: QUEUE_CHARACTER_IMAGE },
      { name: QUEUE_SCENE_IMAGE },
      { name: QUEUE_VIDEO_GEN },
      { name: QUEUE_AUDIO_GEN },
      { name: QUEUE_ASSEMBLY },
    ),
  ],
  exports: [BullModule],
})
export class QueueModule {}
