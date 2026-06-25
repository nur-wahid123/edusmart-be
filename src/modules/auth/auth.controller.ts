import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { Token } from 'src/commons/types/token.type';
import { Request as ExRequest } from 'express';
import { PermissionGuard } from './permission.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('login')
  @ApiOperation({ summary: 'User login' })
  async login(@Body() loginDto: LoginDto): Promise<Token> {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  async me(@Request() req: ExRequest) {
    return req.user;
  }

}
