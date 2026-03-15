import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('exams')
export class Exam {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('jsonb')
  structure: any[]; // Array of exam config objects

  @Column()
  questionCount: number;

  @Column('simple-array')
  targetClasses: string[];

  @Column()
  duration: number; // in minutes

  @Column({ default: false })
  useQuestionTimer: boolean;

  @Column({ default: 'waiting' })
  status: string; // waiting, active, closed

  @Column()
  teacherId: string;

  @CreateDateColumn()
  createdAt: Date;
}
