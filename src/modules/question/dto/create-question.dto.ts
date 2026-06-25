import { IsNotEmpty, IsString, IsEnum, IsOptional, ValidateNested, ArrayNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { QuestionTypeEnum } from 'src/commons/enums/question.enum';

class OptionConfigDto {
  @IsOptional()
  config?: Record<string, any>;
}

export class CreateOptionDto {
  @IsString()
  @IsNotEmpty()
  text: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => OptionConfigDto)
  config?: OptionConfigDto;
}

export class CreateQuestionDto {
  @IsString()
  @IsNotEmpty()
  text: string;

  @IsString()
  @IsNotEmpty()
  explanation: string;

  @IsEnum(QuestionTypeEnum)
  questionType: QuestionTypeEnum;

  @IsOptional()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  options?: CreateOptionDto[];
}

export class CreateQuestionsDto {
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateQuestionDto)
  questions: CreateQuestionDto[];
}