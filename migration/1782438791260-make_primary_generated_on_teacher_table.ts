import { MigrationInterface, QueryRunner } from "typeorm";

export class MakePrimaryGeneratedOnTeacherTable1782438791260 implements MigrationInterface {
    name = 'MakePrimaryGeneratedOnTeacherTable1782438791260'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "test_groups" DROP CONSTRAINT "FK_692738e37fff1a9ea937c2750c5"`);
        await queryRunner.query(`ALTER TABLE "exams" DROP CONSTRAINT "FK_2d2614a04127ac307a39f0280f4"`);
        await queryRunner.query(`ALTER TABLE "question_packs" DROP CONSTRAINT "FK_8b9bbedb5dfc32489994b1516ee"`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "teachers_id_seq" OWNED BY "teachers"."id"`);
        await queryRunner.query(`ALTER TABLE "teachers" ALTER COLUMN "id" SET DEFAULT nextval('"teachers_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "test_groups" ADD CONSTRAINT "FK_692738e37fff1a9ea937c2750c5" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exams" ADD CONSTRAINT "FK_2d2614a04127ac307a39f0280f4" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "question_packs" ADD CONSTRAINT "FK_8b9bbedb5dfc32489994b1516ee" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "question_packs" DROP CONSTRAINT "FK_8b9bbedb5dfc32489994b1516ee"`);
        await queryRunner.query(`ALTER TABLE "exams" DROP CONSTRAINT "FK_2d2614a04127ac307a39f0280f4"`);
        await queryRunner.query(`ALTER TABLE "test_groups" DROP CONSTRAINT "FK_692738e37fff1a9ea937c2750c5"`);
        await queryRunner.query(`ALTER TABLE "teachers" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "teachers_id_seq"`);
        await queryRunner.query(`ALTER TABLE "question_packs" ADD CONSTRAINT "FK_8b9bbedb5dfc32489994b1516ee" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exams" ADD CONSTRAINT "FK_2d2614a04127ac307a39f0280f4" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "test_groups" ADD CONSTRAINT "FK_692738e37fff1a9ea937c2750c5" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
