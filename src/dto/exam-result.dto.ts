import { IsString, IsNotEmpty, IsObject, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateExamResultDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  studentName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  className: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  examId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  examName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty({ type: [Object] })
  questions: any[];
}

export class UpdateExamResultDto {
  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  answers?: any;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  violationCount?: number;
}

export class SubmitExamDto {
  @ApiProperty()
  @IsObject()
  answers: any;
}
