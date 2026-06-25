import { IsString, IsNotEmpty, IsArray, IsNumber, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ExamStructureDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  packid: number;

  @ApiProperty()
  @IsNumber()
  count: number;
}

export class CreateExamDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ type: [ExamStructureDto] })
  @IsArray()
  structure: ExamStructureDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  targetClasses: string[];

  @ApiProperty()
  @IsNumber()
  duration: number;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  useQuestionTimer?: boolean;
}

export class UpdateExamStatusDto {
  @ApiProperty({ enum: ['waiting', 'active', 'closed'] })
  @IsString()
  @IsNotEmpty()
  status: string;
}
