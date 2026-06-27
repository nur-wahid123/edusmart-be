import { Expose } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsStrongPassword,
} from 'class-validator';

export class CreateTeacherDto {
  @IsNotEmpty()
  @IsString()
  public name: string;

  @IsNotEmpty()
  @IsString()
  public username: string;

  @IsNotEmpty()
  @IsString()
  public email: string;

  @IsNotEmpty()
  @IsString()

  @IsNotEmpty()
  @IsString()
  @IsStrongPassword(
    {
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 0, // This disables the symbol requirement
      // Add this to allow passwords without any symbol
    },
    {
      message:
        'Password must be at least 8 characters long and include uppercase, lowercase, and number',
    },
  )
  public password: string;

  @IsNotEmpty()
  @IsString()
  public nip: string;

  @IsNotEmpty()
  @IsString()
  @Expose({ name: 'specific_mastery' })
  public specificMastery: string;
}
