import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MinioService } from '../minio/minio.service';
import { ConfigService } from '@nestjs/config';
import { CreateQuestionPackDto } from 'src/dto/question.dto';

@Injectable()
export class QuestionPacksService {
  create(createDto: CreateQuestionPackDto, sub: number) {
    throw new Error('Method not implemented.');
  }
  constructor(
  ) {}
}
