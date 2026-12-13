import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { DrizzleModule } from '@nestjs/drizzle';
import { ThrottlerModule } from '@nestjs/throttler';
import { drizzle } from 'drizzle-orm/node-postgres';
import { createObserveModule } from '@nestjs/observe';
import { configuration } from './config/configuration';
import { relations } from './db/relations';
import { QueueModule } from './queue/queue.module';
import { StorageModule } from './storage/storage.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { CharactersModule } from './modules/characters/characters.module';
import { ScenesModule } from './modules/scenes/scenes.module';
import { DialogueModule } from './modules/dialogue/dialogue.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { CreditsModule } from './modules/credits/credits.module';
import { QaModule } from './modules/qa/qa.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'vanta-video-api',
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    DrizzleModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        db: drizzle(config.getOrThrow<string>('database.url'), { schema: relations } as any),
      }),
      inject: [ConfigService],
    }),
    QueueModule,
    StorageModule,
    AuthModule,
    ProjectsModule,
    CharactersModule,
    ScenesModule,
    DialogueModule,
    JobsModule,
    CreditsModule,
    QaModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
