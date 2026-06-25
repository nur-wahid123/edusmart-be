import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { TestGroupEntity } from './test-group.entity';
import { Expose } from 'class-transformer';
import { ExamEntity } from './exam.entity';
import { ExamAttemptEntity } from './exam-attempt.entity';
import { CommonBaseEntity } from './common-base.entity';
import { SchoolEntity } from './school.entity';

@Entity('exam_sessions')
export class ExamSessionEntity extends CommonBaseEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  code: string;

  @Column({type:"timestamp with time zone"})
  @Expose({name:"start_at"})
  startAt: Date;

  @Column({type:"timestamp with time zone"})
  @Expose({name:"end_at"})
  endAt: Date;

  @Column()
  @Expose({name:"is_active"})
  isActive: boolean;

  @ManyToOne(()=>TestGroupEntity, (testGroup)=>testGroup.examSessions)
  @Expose({name:"test_group"})
  public testGroup: TestGroupEntity;

  @ManyToOne(()=>ExamEntity, (exam)=>exam.examSessions)
  public exam: ExamEntity;

  @OneToMany(() => ExamAttemptEntity, (examAttempt) => examAttempt.examSession, { cascade: true })
  @Expose({name:"exam_attempt"})
  public examAttempts: ExamAttemptEntity[];

  @Column({ name: 'school_id', nullable: true })
  schoolId: number;

  @ManyToOne(() => SchoolEntity)
  @JoinColumn({ name: 'school_id' })
  school: SchoolEntity;
}
