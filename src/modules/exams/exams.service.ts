import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionPacksService } from '../question-packs/question-packs.service';

@Injectable()
export class ExamsService {
  constructor(
  ) {}
}
