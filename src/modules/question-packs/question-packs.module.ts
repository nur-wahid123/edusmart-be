import { Module } from '@nestjs/common';
import { QuestionPacksController } from './question-packs.controller';
import { QuestionPacksService } from './question-packs.service';

@Module({
  controllers: [QuestionPacksController],
  providers: [QuestionPacksService],
  exports: [QuestionPacksService],
})
export class QuestionPacksModule {}
