import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { TransformInterceptor } from './commons/interceptors/transform.interceptor';
import cookieParser from 'cookie-parser';
import { ResponseInterceptor } from './commons/interceptors/response.interceptor';
import { HttpExceptionFilter } from './commons/filters/http-exception.filter';
import { json, urlencoded } from 'express';
import { AuthService } from './modules/auth/auth.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'debug', 'log'] });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalInterceptors(
    new TransformInterceptor(),
    new ResponseInterceptor(),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));
  app.use(cookieParser());
  // Enable CORS
  const corsDev: string[] = process?.env?.CORS_DEV?.split(',') ?? ['null'];
  const corsStg: string[] = process?.env?.CORS_STG?.split(',') ?? ['null'];
  app.setGlobalPrefix(`api/backend`);
  const appModule = await NestFactory.createApplicationContext(AppModule);
  const authService = appModule.get(AuthService);
  await authService.init();
  app.enableCors({
    origin: [...corsDev, ...corsStg],
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'CONNECT', 'OPTIONS'],
    credentials: true,
  });

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('EduSmart Pro API')
    .setDescription('EduSmart Pro - Exam Management System API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = +process.env.PORT || 3000;
  await app.listen(port, () => {
    console.log(`🚀 Application is running on: http://localhost:${port}/api/backend`);
    console.log(`📚 Swagger documentation: http://localhost:${port}/api`);
  });
}

bootstrap();
