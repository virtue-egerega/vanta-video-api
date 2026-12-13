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
import { CharactersService } from './characters.service';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';

@ApiTags('characters')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/characters')
export class CharactersController {
  constructor(private readonly characters: CharactersService) {}

  @Post()
  create(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Body() dto: CreateCharacterDto,
  ) {
    return this.characters.create(user.id, projectId, dto);
  }

  @Get()
  findAll(@User() user: CurrentUser, @Param('projectId') projectId: string) {
    return this.characters.findAll(user.id, projectId);
  }

  @Get(':id')
  findOne(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
  ) {
    return this.characters.findOne(user.id, projectId, id);
  }

  @Patch(':id')
  update(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCharacterDto,
  ) {
    return this.characters.update(user.id, projectId, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @User() user: CurrentUser,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
  ) {
    return this.characters.remove(user.id, projectId, id);
  }
}
