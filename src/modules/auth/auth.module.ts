import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { UserService } from '../user/user.service';
import { TeacherEntity } from 'src/entities/teacher.entity';
import { JwtService } from '@nestjs/jwt';
import HashPassword from 'src/commons/utils/hash-password.util';
import { UserRepository } from 'src/repositories/user.repository';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, UserService,JwtService,HashPassword, UserRepository],
  exports: [AuthService],
})
export class AuthModule {}
