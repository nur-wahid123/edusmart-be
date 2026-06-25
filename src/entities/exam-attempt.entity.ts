import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { CommonBaseEntity } from './common-base.entity';
import { StudentEntity } from './student.entity';
import { ExamSessionEntity } from './exam-session.entity';
import { Expose } from 'class-transformer';
import { ExamStatusEnum } from '../commons/enums/exam-status.enum';

@Entity('exam_attempts')
export class ExamAttemptEntity extends CommonBaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "timestamp with time zone" })
  @Expose({ name: "start_at" })
  startAt: Date;

  @Column({ type: "timestamp with time zone" })
  @Expose({ name: "submit_at" })
  submitAt: Date;

  @Column({ type: "enum", enum: ExamStatusEnum })
  status: ExamStatusEnum;

  @Column({ nullable: true, type: "numeric" })
  score: string;

  @Column()
  @Expose({ name: "is_passed" })
  isPassed: boolean

  @Column({ default: 0 })
  violationCount: number;

  @ManyToOne(() => StudentEntity, (student) => student.examAttempts)
  student: StudentEntity;

  @ManyToOne(() => ExamSessionEntity, (examSession) => examSession.examAttempts)
  @Expose({ name: "exam_attempts" })
  public examSession: ExamSessionEntity;


}
