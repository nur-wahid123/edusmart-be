import { MigrationInterface, QueryRunner } from "typeorm";

export class FinalizeNewSchoolEntityColumns1781151161327 implements MigrationInterface {
    name = 'FinalizeNewSchoolEntityColumns1781151161327'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" ADD "teachers_limit" integer`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "questions_limit" integer`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "question_packs_limit" integer`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "students_limit" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "students_limit"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "question_packs_limit"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "questions_limit"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "teachers_limit"`);
    }

}
