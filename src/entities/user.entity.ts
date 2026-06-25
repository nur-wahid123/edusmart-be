import { Entity, PrimaryGeneratedColumn, Column, OneToOne, ManyToOne, JoinColumn } from "typeorm";
import { UserTypeEnum } from "src/commons/enums/user-type.enum";
import { Exclude, Expose } from "class-transformer";
import { TeacherEntity } from "./teacher.entity";
import { CommonBaseEntity } from "./common-base.entity";
import { SchoolEntity } from "./school.entity";

@Entity('users')
export class UserEntity extends CommonBaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({nullable: true})
  email: string;

  @Column({ unique: true })
  username: string;

  @Column()
  @Exclude()
  password: string;

  @Column()
  name: string;

  @Column({
    type: "enum",
    enum: UserTypeEnum,
    default: UserTypeEnum.SCHOOL_ADMIN,
  })
  @Expose({name:"user_type"})
  userType: UserTypeEnum;

  @OneToOne(()=> TeacherEntity, (teacher)=>teacher.user)
  public teacher: TeacherEntity;

  @Column({ name: 'school_id', nullable: true })
  schoolId: number;

  @ManyToOne(() => SchoolEntity)
  @JoinColumn({ name: 'school_id' })
  school: SchoolEntity;
}