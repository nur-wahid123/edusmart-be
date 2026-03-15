import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Teacher } from '../entities/teacher.entity';
import { Student } from '../entities/student.entity';
import { QuestionPack } from '../entities/question-pack.entity';
import { Exam } from '../entities/exam.entity';
import { ExamResult } from '../entities/exam-result.entity';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 5432),
  username: configService.get('DB_USERNAME', 'postgres'),
  password: configService.get('DB_PASSWORD', 'postgres'),
  database: configService.get('DB_NAME', 'edusmart'),
  entities: [Teacher, Student, QuestionPack, Exam, ExamResult],
  synchronize: false, // Use migrations instead of synchronize
  logging: configService.get('NODE_ENV') === 'development',
});
