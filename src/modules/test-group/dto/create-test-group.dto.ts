import { Expose } from "class-transformer";
import { IsNotEmpty, IsString, IsArray, ArrayNotEmpty, IsInt } from "class-validator";

export class CreateTestGroupDto {
    @IsNotEmpty()
    @IsString()
    public name: string;

    @Expose({ name: "student_ids" })
    @IsArray()
    @ArrayNotEmpty()
    @IsInt({ each: true })
    studentIds: number[];
}