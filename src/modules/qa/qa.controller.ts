import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/current-user.decorator';
import type { CurrentUser } from '../auth/user.types';
import { QaReviewDto } from './dto/qa-review.dto';
import { QaService } from './qa.service';

@ApiTags('qa')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('qa')
export class QaController {
  constructor(private readonly qa: QaService) {}

  @Post('review')
  review(@User() user: CurrentUser, @Body() dto: QaReviewDto) {
    return this.qa.review(user.id, dto.projectId);
  }
}
