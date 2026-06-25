import { Module } from '@nestjs/common';
import { SchoolService } from './school.service';
import { SchoolController } from './school.controller';
import { SchoolRepository } from 'src/repositories/school.repository';
import { UserService } from '../user/user.service';
import { UserRepository } from 'src/repositories/user.repository';
import HashPassword from 'src/commons/utils/hash-password.util';
import { JwtService } from '@nestjs/jwt';

@Module({
  controllers: [SchoolController],
  providers: [JwtService, SchoolService, SchoolRepository,UserService, UserRepository,HashPassword],
})
export class SchoolModule {}
