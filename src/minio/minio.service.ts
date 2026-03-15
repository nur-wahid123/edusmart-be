import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createMinioClient, getMinioBucket } from '../config/minio.config';
import * as MinIO from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private client: MinIO.Client;
  private bucket: string;

  constructor(private configService: ConfigService) {
    this.client = createMinioClient(configService);
    this.bucket = getMinioBucket(configService);
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket, 'us-east-1');
        console.log(`✅ MinIO bucket "${this.bucket}" created`);
      } else {
        console.log(`✅ MinIO bucket "${this.bucket}" exists`);
      }
    } catch (error) {
      console.warn('⚠️ MinIO connection failed. File uploads may not work:', error.message);
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    path: string,
  ): Promise<string> {
    const fileName = `${path}/${Date.now()}-${file.originalname}`;
    await this.client.putObject(
      this.bucket,
      fileName,
      file.buffer,
      file.size,
      {
        'Content-Type': file.mimetype,
      },
    );
    return fileName;
  }

  async getFileUrl(fileName: string, expiry: number = 7 * 24 * 60 * 60): Promise<string> {
    return await this.client.presignedGetObject(this.bucket, fileName, expiry);
  }

  async deleteFile(fileName: string): Promise<void> {
    await this.client.removeObject(this.bucket, fileName);
  }
}
