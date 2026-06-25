import { Module } from '@nestjs/common';
import { ImageService } from './image.service';
import { ImageController } from './image.controller';
import { ImageRepository } from 'src/repositories/image.repository';
import { ImageLinkRepository } from 'src/repositories/image-link.repository';
import { MinioService } from '../minio/minio.service';

@Module({
  controllers: [ImageController],
  providers: [ImageService, MinioService, ImageRepository, ImageLinkRepository],
})
export class ImageModule {}
