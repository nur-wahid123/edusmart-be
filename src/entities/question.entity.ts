import { Column, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { CommonBaseEntity } from "./common-base.entity";
import { QuestionPackEntity } from "./question-pack.entity";
import { Expose } from "class-transformer";
import { QuestionTypeEnum } from "../commons/enums/question.enum";
import { OptionEntity } from "./option.entity";

@Entity('questions')
export class QuestionEntity extends CommonBaseEntity {
    @PrimaryGeneratedColumn()
    public id: number;

    @Column({ type: "text" })
    text: string;

    @Column({
        type: "enum",
        enum: QuestionTypeEnum,
    })
    @Expose({ name: "question_type" })
    questionType: QuestionTypeEnum;

    @Column()
    explanation: string;

    @ManyToMany(() => QuestionPackEntity, (questionPack) => questionPack.questions, { cascade: true })
    @JoinTable()
    @Expose({ name: "question_pack" })
    public questionPacks: QuestionPackEntity[]

    @OneToMany(() => OptionEntity, (option) => option.question, { cascade: true })
    public options: OptionEntity[]
}