import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('exam_results')
export class ExamResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  studentName: string;

  @Column()
  studentId: string;

  @Column()
  className: string;

  @Column()
  examId: string;

  @Column()
  examName: string;

  @Column()
  teacherId: string;

  @Column({ default: 'in_progress' })
  status: string; // in_progress, completed

  @Column('jsonb', { nullable: true })
  answers: any;

  @Column('jsonb', { nullable: true })
  questions: any[];

  @Column('jsonb', { nullable: true })
  detailedAnswers: any[];

  @Column('float', { nullable: true })
  score: number;

  @Column({ default: 0 })
  violationCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  submittedAt: Date;
}
