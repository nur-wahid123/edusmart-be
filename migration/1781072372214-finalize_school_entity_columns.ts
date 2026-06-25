import { MigrationInterface, QueryRunner } from "typeorm";

export class FinalizeSchoolEntityColumns1781072372214 implements MigrationInterface {
    name = 'FinalizeSchoolEntityColumns1781072372214'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" ADD "is_demo" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "is_active" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "phone" character varying(50)`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "description" text DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "email" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "image" integer`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "start_date" character varying`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "name"`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "name" character varying(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "address" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "address" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "name"`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "name" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "start_date"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "image"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "description"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "phone"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "is_active"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "is_demo"`);
    }

}
