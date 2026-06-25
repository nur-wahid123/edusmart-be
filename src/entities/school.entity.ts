import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { CommonBaseEntity } from "./common-base.entity";
import { UserEntity } from "./user.entity";
import { ClassEntity } from "./class.entity";
import { StudentEntity } from "./student.entity";
import { TestGroupEntity } from "./test-group.entity";
import { ExamEntity } from "./exam.entity";
import { QuestionPackEntity } from "./question-pack.entity";
import { ExamSessionEntity } from "./exam-session.entity";
import { Expose } from "class-transformer";

@Entity('schools')
export class SchoolEntity extends CommonBaseEntity {

    // Column

    @PrimaryGeneratedColumn()
    public id: number;

    @Column({ type: 'boolean', default: true })
    @Expose({ name: 'is_demo' })
    public isDemo: boolean;

    @Column({ type: 'boolean', default: true })
    @Expose({ name: 'is_active' })
    public isActive: boolean;

    @Column({ type: 'varchar', length: 255 })
    @Expose({ name: 'name' })
    public name: string;

    @Column({ type: 'text', nullable: true })
    @Expose({ name: 'address' })
    public address?: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    @Expose({ name: 'phone' })
    public phone?: string;

    @Column({ type: 'text', nullable: true, default: '' })
    @Expose({ name: 'description' })
    public description: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    @Expose({ name: 'email' })
    public email: string;

    @Column({ nullable: true })
    @Expose({ name: 'image' })
    public image?: number;

    @Column({ nullable: true })
    @Expose({ name: 'start_date' })
    public startDate: string;

    //limitations

    @Column({ type: 'int', nullable: true })
    @Expose({ name: 'teachers_limit' })
    public teachersLimit?: number;

    @Column({ type: 'int', nullable: true })
    @Expose({ name: 'questions_limit' })
    public questionsLimit?: number;

    @Column({ type: 'int', nullable: true })
    @Expose({ name: 'question_packs_limit' })
    public questionPacksLimit?: number;

    @Column({ type: 'int', nullable: true })
    @Expose({ name: 'students_limit' })
    public studentsLimit?: number;

    // Relation

    @OneToMany(() => UserEntity, (user) => user.school, { cascade: true })
    users: UserEntity[];

    @OneToMany(() => ClassEntity, (classes) => classes.school, { cascade: true })
    classes: ClassEntity[];

    @OneToMany(() => StudentEntity, (student) => student.school, { cascade: true })
    students: StudentEntity[];

    @OneToMany(() => TestGroupEntity, (testGroup) => testGroup.school, { cascade: true })
    @Expose({ name: "test_groups" })
    testGroups: TestGroupEntity[];

    @OneToMany(() => ExamEntity, (exam) => exam.school, { cascade: true })
    exams: ExamEntity[];

    @OneToMany(() => QuestionPackEntity, (questionPack) => questionPack.school, { cascade: true })
    @Expose({ name: "question_packs" })
    questionPacks: QuestionPackEntity[];

    @OneToMany(() => ExamSessionEntity, (examSession) => examSession.school, { cascade: true })
    @Expose({ name: "exam_sessions" })
    examSessions: ExamSessionEntity[];
}