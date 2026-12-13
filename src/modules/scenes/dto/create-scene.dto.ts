import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateSceneDto {
  @IsInt()
  @IsPositive()
  orderIndex: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsOptional()
  @MaxLength(5000)
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  setting?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  mood?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  cameraDirections?: string;

  @IsInt()
  @IsPositive()
  @IsOptional()
  durationSeconds?: number;
}
