import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuestionPackDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ type: [Object] })
  @IsArray()
  questions: any[];

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  level: string;
}

export class UpdateQuestionPackDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ type: [Object], required: false })
  @IsArray()
  @IsOptional()
  questions?: any[];

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  level?: string;
}

export class ImportQuestionsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  text: string;
}
