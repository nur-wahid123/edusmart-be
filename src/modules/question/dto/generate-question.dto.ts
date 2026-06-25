import { ApiProperty } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import { IsEnum, IsNotEmpty, IsNumber, IsString, ValidateIf, IsArray, ValidateNested } from "class-validator";
import { QuestionTypeEnum } from "src/commons/enums/question.enum";


export class QuestionTypeComplex {
    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    count: number;

    @ApiProperty()
    @IsNotEmpty()
    @IsEnum(QuestionTypeEnum)
    @Expose({ name: "question_type" })
    questionType: QuestionTypeEnum;
}
/**
 * DTO for generating standard (single-type) OR complex (multi-type) questions.
 * Use `questionType` (enum) for single-type batch.
 * Use `questionTypes` (array of QuestionTypeComplex) for complex batch.
 */
export class GenerateQuestionDto {

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    public grade: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    public subject: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    public count: number;

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    @Expose({ name: "user_input" })
    public userInput: string;

    /**
     * Use this for generating questions of a single type.
     */
    @ApiProperty({
        required: false,
        enum: QuestionTypeEnum,
        description: "Single question type to generate."
    })
    @ValidateIf(o => o.questionTypes === undefined || o.questionTypes === null)
    @IsNotEmpty()
    @IsEnum(QuestionTypeEnum, { message: 'questionType must be a valid QuestionTypeEnum value' })
    @Expose({ name: "question_type" })
    public questionType?: QuestionTypeEnum;
    
    /**
     * Use this for generating complex batches with multiple types and counts.
    */
   @ApiProperty({
       required: false,
       type: [QuestionTypeComplex],
       description: "Complex batch: array specifying count and type for each question group."
    })
    @ValidateIf(o => o.questionType === undefined || o.questionType === null)
    @IsArray({ message: 'questionTypes must be an array for complex mode' })
    @Expose({ name: "question_types" })
    @Type(() => QuestionTypeComplex)
    @ValidateNested({ each: true })
    public questionTypes?: QuestionTypeComplex[] = [];

}