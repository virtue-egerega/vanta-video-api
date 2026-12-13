import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateDialogueLineDto {
  @IsInt()
  @IsPositive()
  orderIndex: number;

  @IsUUID()
  @IsOptional()
  characterId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  text: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  direction?: string;
}
