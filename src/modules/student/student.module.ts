import { Module } from '@nestjs/common';
import { StudentService } from './student.service';
import { StudentController } from './student.controller';
import { JwtService } from '@nestjs/jwt';
import { StudentRepository } from 'src/repositories/student.repository';

@Module({
  controllers: [StudentController],
  providers: [
    StudentService,
    StudentRepository,
    JwtService,
  ],
})
export class StudentModule {}
