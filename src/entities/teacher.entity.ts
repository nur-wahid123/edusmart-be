import { Entity, Column, OneToMany, OneToOne, JoinColumn, PrimaryGeneratedColumn } from 'typeorm';
import { CommonBaseEntity } from './common-base.entity';
import { Expose } from 'class-transformer';
import { QuestionPackEntity } from './question-pack.entity';
import { TestGroupEntity } from './test-group.entity';
import { ExamEntity } from './exam.entity';
import { UserEntity } from './user.entity';

@Entity('teachers')
export class TeacherEntity extends CommonBaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nip: string;

  @Column()
  @Expose({ name: "specific_mastery" })
  specificMastery: string;

  @OneToMany(() => QuestionPackEntity, (questionPack) => questionPack.teacher)
  @Expose({ name: "question_pack" })
  public questionPack: QuestionPackEntity[];

  @OneToMany(() => TestGroupEntity, (testGroup) => testGroup.teacher)
  @Expose({ name: "test_group" })
  public testGroups: TestGroupEntity[];

  @OneToMany(() => ExamEntity, (exam) => exam.teacher)
  @Expose({ name: "exams" })
  public exams: ExamEntity[];

  @OneToOne(() => UserEntity, (user) => user.teacher, { onDelete: "CASCADE" })
  @JoinColumn()
  public user: UserEntity;
}
