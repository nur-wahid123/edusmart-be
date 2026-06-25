import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { QuestionEntity } from './question.entity';
import { TeacherEntity } from './teacher.entity';
import { ExamEntity } from './exam.entity';
import { Expose } from 'class-transformer';
import { CommonBaseEntity } from './common-base.entity';
import { SchoolEntity } from './school.entity';

@Entity('question_packs')
export class QuestionPackEntity extends CommonBaseEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @ManyToMany(()=> QuestionEntity, (question)=>question.questionPacks, { cascade: true })
  questions: QuestionEntity[]; // Array of question objects

  @ManyToOne(()=>TeacherEntity, (teacher)=>teacher.questionPack)
  teacher: TeacherEntity;

  @OneToMany(() => ExamEntity, (exam) => exam.questionPack, { cascade: true })
  @Expose({ name: "exams" })
  public exams: ExamEntity[];

  @Column({ name: 'school_id', nullable: true })
  schoolId: number;

  @ManyToOne(() => SchoolEntity)
  @JoinColumn({ name: 'school_id' })
  school: SchoolEntity;
}
