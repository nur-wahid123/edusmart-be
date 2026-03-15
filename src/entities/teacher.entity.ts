import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('teachers')
export class Teacher {
  @PrimaryColumn()
  id: string; // GA1024 format

  @Column({ default: '123456' })
  pin: string;

  @CreateDateColumn()
  createdAt: Date;
}
