import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { StudentEntity } from "./student.entity";
import { Expose } from "class-transformer";
import { CommonBaseEntity } from "./common-base.entity";
import { SchoolEntity } from "./school.entity";

@Entity('classes')
export class ClassEntity extends CommonBaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @OneToMany(() => StudentEntity, (student) => student.studentClass)
    @Expose({ name: "student_class" })
    public students: StudentEntity[];

    @Column({ name: 'school_id', nullable: true })
    schoolId: number;

    @ManyToOne(() => SchoolEntity)
    @JoinColumn({ name: 'school_id' })
    school: SchoolEntity;
}