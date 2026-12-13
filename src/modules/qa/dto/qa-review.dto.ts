import { IsUUID } from 'class-validator';

export class QaReviewDto {
  @IsUUID()
  projectId: string;
}
