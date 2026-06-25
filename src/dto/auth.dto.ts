import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TeacherLoginDto {
  @ApiProperty({ example: 'GA1024' })
  @IsString()
  @IsNotEmpty()
  teacherid: number;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  pin: string;
}

export class ChangePinDto {
  @ApiProperty({ example: '654321' })
  @IsString()
  @MinLength(4)
  newPin: string;
}
