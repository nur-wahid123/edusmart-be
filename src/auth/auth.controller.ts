import { Controller, Post, Body, Get, UseGuards, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { TeacherLoginDto, ChangePinDto } from '../dto/auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentTeacher } from './current-teacher.decorator';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Teacher login' })
  async login(@Body() loginDto: TeacherLoginDto) {
    return this.authService.login(loginDto);
  }

  @Patch('change-pin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change teacher PIN' })
  async changePin(
    @CurrentTeacher() teacherId: string,
    @Body() changePinDto: ChangePinDto,
  ) {
    return this.authService.changePin(teacherId, changePinDto);
  }

  @Get('pins')
  @ApiOperation({ summary: 'Get all teacher pins (admin only)' })
  async getAllPins() {
    return this.authService.getAllTeacherPins();
  }

  @Get('valid-ids')
  @ApiOperation({ summary: 'Get valid teacher IDs' })
  async getValidIds() {
    return this.authService.getValidTeacherIds();
  }
}
