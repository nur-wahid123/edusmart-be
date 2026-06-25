import {
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CommonBaseEntity } from './common-base.entity';
import { ImageEntity } from './image.entity';

@Entity('image_links')
export class ImageLinks extends CommonBaseEntity {
  @PrimaryGeneratedColumn()
  public id?: number;

  @OneToMany(() => ImageEntity, (image) => image.imageLink, {
    nullable: false,
  })
  @JoinColumn({ name: 'image_id' })
  images: ImageEntity[];

}
