import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('question_packs')
export class QuestionPack {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('jsonb')
  questions: any[]; // Array of question objects

  @Column()
  level: string; // SD, SMP, SMA

  @Column()
  teacherId: string;

  @CreateDateColumn()
  createdAt: Date;
}
