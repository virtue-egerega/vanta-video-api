import { Module } from '@nestjs/common';
import { ScenesModule } from '../scenes/scenes.module';
import { DialogueController } from './dialogue.controller';
import { DialogueService } from './dialogue.service';

@Module({
  imports: [ScenesModule],
  controllers: [DialogueController],
  providers: [DialogueService],
})
export class DialogueModule {}
