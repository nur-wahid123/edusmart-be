import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { CommonBaseEntity } from "./common-base.entity";
import { Expose } from "class-transformer";
import { ExamAttemptEntity } from "./exam-attempt.entity";
import { QuestionEntity } from "./question.entity";

@Entity('student_answers')
export class StudentAnswerEntity extends CommonBaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => ExamAttemptEntity, { onDelete: 'CASCADE' })
    @Expose({ name: "exam_attempt" })
    examAttempt: ExamAttemptEntity;

    @ManyToOne(() => QuestionEntity)
    question: QuestionEntity;

    @Column()
    @Expose({ name: "is_correct" })
    isCorrect: boolean

    @Column({ type: "numeric", nullable: true })
    @Expose({ name: "points_earned" })
    pointsEarned: string

    @Column({ type: "jsonb", nullable: true })
    public answer: Record<string, any>;

}