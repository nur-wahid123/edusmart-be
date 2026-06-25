import { Type } from "class-transformer";
import { ArrayNotEmpty, IsNotEmpty, IsString, ValidateNested } from "class-validator";
import { CreateQuestionDto } from "src/modules/question/dto/create-question.dto";

export class CreateQuestionPackDto{

    @IsNotEmpty()
    @IsString()
    name: string;

    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => CreateQuestionDto)
    questions: CreateQuestionDto[];
    
}