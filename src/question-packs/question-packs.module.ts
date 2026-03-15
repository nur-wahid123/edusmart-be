import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuestionPacksController } from './question-packs.controller';
import { QuestionPacksService } from './question-packs.service';
import { QuestionPack } from '../entities/question-pack.entity';
import { MinioModule } from '../minio/minio.module';

@Module({
  imports: [TypeOrmModule.forFeature([QuestionPack]), MinioModule],
  controllers: [QuestionPacksController],
  providers: [QuestionPacksService],
  exports: [QuestionPacksService],
})
export class QuestionPacksModule {}
