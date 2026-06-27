import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { ThrottlerModule } from '@nestjs/throttler';
import { redisStore } from 'cache-manager-redis-yet';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { typeOrmAsyncConfig } from './commons/config/database.config';
import { QuestionModule } from './modules/question/question.module';
import { AuthModule } from './modules/auth/auth.module';
import { SchoolModule } from './modules/school/school.module';
import { ImageModule } from './modules/image/image.module';
import { TeacherModule } from './modules/teacher/teacher.module';
import { ClassesModule } from './modules/classes/classes.module';
import { StudentModule } from './modules/student/student.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync(typeOrmAsyncConfig),
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        try {
          const store = await redisStore({
            socket: {
              host: configService.get('REDIS_HOST', 'localhost'),
              port: configService.get('REDIS_PORT', 6379),
            },
            password: configService.get('REDIS_PASSWORD'),
          });
          return {
            store,
            ttl: 300, // 5 minutes default
          };
        } catch (error) {
          console.warn('⚠️ Redis connection failed. Caching disabled:', error.message);
          return {
            ttl: 300,
          };
        }
      },
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    AuthModule,
    // StudentsModule,
    // QuestionPacksModule,
    // ExamsModule,
    // ExamResultsModule,
    // MinioModule,
    QuestionModule,
    SchoolModule,
    TeacherModule,
    ImageModule, 
    ClassesModule,
    StudentModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
