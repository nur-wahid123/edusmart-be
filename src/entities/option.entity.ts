import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { CommonBaseEntity } from "./common-base.entity";
import { QuestionEntity } from "./question.entity";

@Entity('options')
export class OptionEntity extends CommonBaseEntity{
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    public text: string;

    @ManyToOne(()=>QuestionEntity, (question)=>question.options, {onDelete:"CASCADE"})
    public question: QuestionEntity;

    @Column({ type: "jsonb", nullable: true })
    public config: Record<string, any>;
}