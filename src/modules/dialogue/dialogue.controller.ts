import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/current-user.decorator';
import type { CurrentUser } from '../auth/user.types';
import { DialogueService } from './dialogue.service';
import { CreateDialogueLineDto } from './dto/create-dialogue-line.dto';

@ApiTags('dialogue')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/scenes/:sceneId/dialogue')
export class DialogueController {
  constructor(private readonly dialogue: DialogueService) {}

  @Post()
  create(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('sceneId') sceneId: string,
    @Body() dto: CreateDialogueLineDto,
  ) {
    return this.dialogue.create(user.id, projectId, sceneId, dto);
  }

  @Get()
  findAll(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('sceneId') sceneId: string,
  ) {
    return this.dialogue.findAll(user.id, projectId, sceneId);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('sceneId') sceneId: string,
    @Param('id') id: string,
  ) {
    return this.dialogue.remove(user.id, projectId, sceneId, id);
  }
}
