import { Column, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { TeacherEntity } from "./teacher.entity";
import { StudentEntity } from "./student.entity";
import { ExamSessionEntity } from "./exam-session.entity";
import { Expose } from "class-transformer";
import { BaseSchoolEntity } from "./base-school.entity";
import { CommonBaseEntity } from "./common-base.entity";
import { SchoolEntity } from "./school.entity";

@Entity('test_groups')
export class TestGroupEntity extends CommonBaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string

    @ManyToOne(() => TeacherEntity, (teacher) => teacher.testGroups)
    teacher: TeacherEntity;

    @ManyToMany(() => StudentEntity, (student) => student.testGroups)
    students: StudentEntity[];

    @OneToMany(() => ExamSessionEntity, (examSession) => examSession.testGroup, { cascade: true })
    @Expose({ name: "exam_sessions" })
    public examSessions: ExamSessionEntity[];

    @Column({ name: 'school_id', nullable: true })
    schoolId: number;

    @ManyToOne(() => SchoolEntity)
    @JoinColumn({ name: 'school_id' })
    school: SchoolEntity;

}