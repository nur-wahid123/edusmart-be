import { Module } from '@nestjs/common';
import { TeacherService } from './teacher.service';
import { TeacherController } from './teacher.controller';
import { TeacherRepository } from 'src/repositories/teacher.repository';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import HashPassword from 'src/commons/utils/hash-password.util';
import { UserRepository } from 'src/repositories/user.repository';

@Module({
  controllers: [TeacherController],
  providers: [TeacherService,TeacherRepository , JwtService, UserService, HashPassword, UserRepository],
})
export class TeacherModule {}
