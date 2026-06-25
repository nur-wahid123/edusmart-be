import { IsNotEmpty, IsString } from "class-validator";

export class CreateSchoolAdminDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsString()
    username: string;
}