import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { TeacherEntity } from './teacher.entity';
import { QuestionPackEntity } from './question-pack.entity';
import { Expose } from 'class-transformer';
import { ExamSessionEntity } from './exam-session.entity';
import { BaseSchoolEntity } from './base-school.entity';
import { CommonBaseEntity } from './common-base.entity';
import { SchoolEntity } from './school.entity';

@Entity('exams')
export class ExamEntity extends CommonBaseEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  description: string;

  @Column()
  duration: number; // in minutes

  @Column()
  @Expose({name:"passing_grade"})
  passingGrade: number; // in minutes

  @Column({ type: "jsonb", nullable: true })
  public config: Record<string, any>;

  @ManyToOne(()=>TeacherEntity, (teacher)=>teacher.exams)
  public teacher: TeacherEntity;

  @ManyToOne(()=>QuestionPackEntity, (questionPack)=>questionPack.exams)
  @Expose({name:"question_pack"})
  public questionPack: QuestionPackEntity;

  @OneToMany(() => ExamSessionEntity, (examSession) => examSession.exam, { cascade: true })
  @Expose({ name: "exam_sessions" })
  public examSessions: ExamSessionEntity[];

  @Column({ name: 'school_id', nullable: true })
  schoolId: number;

  @ManyToOne(() => SchoolEntity)
  @JoinColumn({ name: 'school_id' })
  school: SchoolEntity;
}
