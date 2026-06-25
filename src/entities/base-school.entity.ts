import { Column, CreateDateColumn, DeleteDateColumn, JoinColumn, ManyToOne, UpdateDateColumn } from "typeorm";
import { SchoolEntity } from "./school.entity";
import { Expose } from "class-transformer";

export class BaseSchoolEntity {

    @Column({ name: 'school_id', nullable: true })
    schoolId: number;

    @ManyToOne(() => SchoolEntity)
    @JoinColumn({ name: 'school_id' })
    school: SchoolEntity;

    /**
 * Changelog
 */
    @CreateDateColumn({ type: 'timestamp with time zone' })
    @Expose({ name: 'created_at' })
    createdAt!: Date;

    @Column({ nullable: true })
    @Expose({ name: 'created_by' })
    createdBy!: number;

    @UpdateDateColumn({ nullable: true, type: 'timestamp with time zone' })
    @Expose({ name: 'updated_at' })
    updatedAt!: Date;

    @Column({ nullable: true })
    @Expose({ name: 'updated_by' })
    updatedBy!: number;

    /**
     * Soft deletion
     */

    @DeleteDateColumn({
        type: 'timestamp with time zone',
        default: null,
        nullable: true,
    })
    @Expose({ name: 'deleted_at' })
    deletedAt!: Date;

    @Column({ default: null, nullable: true })
    @Expose({ name: 'deleted_by' })
    deletedBy!: number;
}