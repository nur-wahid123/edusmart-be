import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus, Request, Param, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { Token } from 'src/commons/types/token.type';
import { Request as ExRequest } from 'express';
import { PermissionGuard } from './permission.guard';
import { SetRole } from 'src/commons/decorators/role.decorator';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';
import { Payload } from 'src/commons/decorators/payload.decorator';
import { JwtPayload } from './jwt-payload.interface';
import { EditProfileDto } from './dto/edit-profile.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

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

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Post('impersonate-login/:id')
  @HttpCode(HttpStatus.OK)
  @SetRole(UserTypeEnum.SUPERADMIN)
  async impersonate(@Param('id') id: string) {
    return this.authService.impersonateUser(id);
  }

  @Patch('edit')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  async edit(@Body() body: EditProfileDto, @Payload() payload: JwtPayload) {
    return this.authService.editProfile(body, +payload.sub);
  }

  @Patch('edit-password')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  async editPassword(
    @Body() body: ResetPasswordDto,
    @Payload() payload: JwtPayload,
  ) {
    return this.authService.editPassword(
      body,
      +payload.sub,
      Number(payload.school_id),
    );
  }

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Get('profile')
  @HttpCode(HttpStatus.OK)
  async profile(@Payload() payload: JwtPayload) {
    return this.authService.getUser(payload);
  }

}
