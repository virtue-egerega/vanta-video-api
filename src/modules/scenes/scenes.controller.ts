import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/current-user.decorator';
import type { CurrentUser } from '../auth/user.types';
import { CreateSceneDto } from './dto/create-scene.dto';
import { UpdateSceneDto } from './dto/update-scene.dto';
import { ScenesService } from './scenes.service';

@ApiTags('scenes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/scenes')
export class ScenesController {
  constructor(private readonly scenes: ScenesService) {}

  @Post()
  create(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Body() dto: CreateSceneDto,
  ) {
    return this.scenes.create(user.id, projectId, dto);
  }

  @Get()
  findAll(@User() user: CurrentUser, @Param('projectId') projectId: string) {
    return this.scenes.findAll(user.id, projectId);
  }

  @Get(':id')
  findOne(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
  ) {
    return this.scenes.findOne(user.id, projectId, id);
  }

  @Patch(':id')
  update(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @Body() dto: UpdateSceneDto,
  ) {
    return this.scenes.update(user.id, projectId, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
  ) {
    return this.scenes.remove(user.id, projectId, id);
  }
}
