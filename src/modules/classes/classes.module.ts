import { Module } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { ClassesController } from './classes.controller';
import { JwtService } from '@nestjs/jwt';
import { ClassRepository } from 'src/repositories/classes.repository';

@Module({
  controllers: [ClassesController],
  providers: [
    ClassesService,
    JwtService,
    ClassRepository
  ],
})
export class ClassesModule {}
