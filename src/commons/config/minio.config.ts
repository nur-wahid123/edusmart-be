import { ConfigService } from '@nestjs/config';
import * as MinIO from 'minio';

export const createMinioClient = (configService: ConfigService) => {
  return new MinIO.Client({
    endPoint: configService.get('MINIO_ENDPOINT', 'localhost'),
    port: parseInt(configService.get('MINIO_PORT', '9000')),
    useSSL: configService.get('MINIO_USE_SSL', 'false') === 'true',
    accessKey: configService.get('MINIO_ACCESS_KEY', 'minioadmin'),
    secretKey: configService.get('MINIO_SECRET_KEY', 'minioadmin'),
  });
};

export const getMinioBucket = (configService: ConfigService) => {
  return configService.get('MINIO_BUCKET', 'edusmart');
};
