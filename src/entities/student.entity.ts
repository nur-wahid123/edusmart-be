import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany, OneToMany, JoinTable, JoinColumn } from 'typeorm';
import { Expose } from 'class-transformer';
import { ClassEntity } from './class.entity';
import { TestGroupEntity } from './test-group.entity';
import { ExamAttemptEntity } from './exam-attempt.entity';
import { BaseSchoolEntity } from './base-school.entity';
import { CommonBaseEntity } from './common-base.entity';
import { SchoolEntity } from './school.entity';

@Entity('students')
export class StudentEntity extends CommonBaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  @Expose({ name: "student_id" })
  studentId: string;

  @ManyToOne(() => ClassEntity, { onDelete: "SET NULL" })
  @Expose({ name: "student_class" })
  studentClass: ClassEntity;

  @ManyToMany(() => TestGroupEntity, (testGroup) => testGroup.students)
  @JoinTable()
  @Expose({ name: "test_groups" })
  public testGroups: TestGroupEntity[];

  @OneToMany(() => ExamAttemptEntity, (examAttempt) => examAttempt.student, { cascade: true })
  @Expose({ name: "exam_attempt" })
  public examAttempts: ExamAttemptEntity[];

  @Column({ name: 'school_id', nullable: true })
  schoolId: number;

  @ManyToOne(() => SchoolEntity)
  @JoinColumn({ name: 'school_id' })
  school: SchoolEntity;
}
