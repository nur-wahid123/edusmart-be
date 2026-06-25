import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { CommonBaseEntity } from "./common-base.entity";
import { UserEntity } from "./user.entity";
import { Expose } from "class-transformer";

@Entity('impersonation_logs')
export class ImpersonationLogEntity extends CommonBaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => UserEntity)
    admin: UserEntity;

    @ManyToOne(() => UserEntity)
    @Expose({ name: "target_user" })
    targetUser: UserEntity;

    @Column({ type: "text" })
    reason: string;

}