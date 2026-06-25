import { IsString, IsOptional, IsEnum, IsNumber, IsEmail, MinLength, MaxLength, IsNotEmpty } from 'class-validator';
import { Expose } from 'class-transformer';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';

export class RegisterDto {

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsNotEmpty()
    @IsString()
    username: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(6)
    password: string;

    @Expose({ name: 'confirm_password' })
    @IsNotEmpty()
    @IsString()
    @MinLength(6)
    confirmPassword: string;

    @IsNotEmpty()
    @IsString()
    name: string;

    @Expose({ name: 'user_type' })
    @IsNotEmpty()
    @IsEnum(UserTypeEnum)
    @IsOptional()
    userType?: UserTypeEnum;

    @IsNotEmpty()
    @Expose()
    @IsOptional()
    @IsNumber()
    schoolId?: number;
}