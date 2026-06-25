import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1778376284697 implements MigrationInterface {
    name = 'Init1778376284697'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "options" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "text" character varying NOT NULL, "config" jsonb, "question_id" integer, CONSTRAINT "PK_d232045bdb5c14d932fba18d957" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."questions_question_type_enum" AS ENUM('MULTIPLE', 'MULTIPLE_COMPLEX', 'MATCHING', 'ORDERING', 'TRUE_FALSE', 'ONEWORD')`);
        await queryRunner.query(`CREATE TABLE "questions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "text" text NOT NULL, "question_type" "public"."questions_question_type_enum" NOT NULL, "explanation" character varying NOT NULL, CONSTRAINT "PK_08a6d4b0f49ff300bf3a0ca60ac" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "schools" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "name" character varying NOT NULL, "address" character varying NOT NULL, CONSTRAINT "PK_95b932e47ac129dd8e23a0db548" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "classes" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "name" character varying NOT NULL, "school_id" integer, CONSTRAINT "PK_e207aa15404e9b2ce35910f9f7f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."exam_attempts_status_enum" AS ENUM('in_progress', 'submitted', 'timed_out')`);
        await queryRunner.query(`CREATE TABLE "exam_attempts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "start_at" TIMESTAMP WITH TIME ZONE NOT NULL, "submit_at" TIMESTAMP WITH TIME ZONE NOT NULL, "status" "public"."exam_attempts_status_enum" NOT NULL, "score" numeric, "is_passed" boolean NOT NULL, "violation_count" integer NOT NULL DEFAULT '0', "student_id" integer, "exam_session_id" integer, CONSTRAINT "PK_4eb6c7775e0a9c178ef7f4826f9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "students" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "name" character varying NOT NULL, "student_id" character varying NOT NULL, "school_id" integer, "student_class_id" integer, CONSTRAINT "PK_7d7f07271ad4ce999880713f05e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "test_groups" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "name" character varying NOT NULL, "school_id" integer, "teacher_id" integer, CONSTRAINT "PK_1ba56afbca87fd77194d60a3eb3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "exam_sessions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "code" character varying NOT NULL, "start_at" TIMESTAMP WITH TIME ZONE NOT NULL, "end_at" TIMESTAMP WITH TIME ZONE NOT NULL, "is_active" boolean NOT NULL, "school_id" integer, "test_group_id" integer, "exam_id" integer, CONSTRAINT "PK_e7864af3b38e87bb9ca90d96322" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "exams" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "title" character varying NOT NULL, "description" character varying NOT NULL, "duration" integer NOT NULL, "passing_grade" integer NOT NULL, "config" jsonb, "school_id" integer, "teacher_id" integer, "question_pack_id" integer, CONSTRAINT "PK_b43159ee3efa440952794b4f53e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "question_packs" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "name" character varying NOT NULL, "school_id" integer, "teacher_id" integer, CONSTRAINT "PK_037316b4be9df7101a66e90909b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "teachers" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" integer NOT NULL, "nip" character varying NOT NULL, "specific_mastery" character varying NOT NULL, "user_id" integer, CONSTRAINT "REL_4668d4752e6766682d1be0b346" UNIQUE ("user_id"), CONSTRAINT "PK_a8d4f83be3abe4c687b0a0093c8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."users_user_type_enum" AS ENUM('basic', 'school-admin', 'teacher')`);
        await queryRunner.query(`CREATE TABLE "users" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "email" character varying, "username" character varying NOT NULL, "password" character varying NOT NULL, "name" character varying NOT NULL, "user_type" "public"."users_user_type_enum" NOT NULL DEFAULT 'school-admin', "school_id" integer, CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "student_answers" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "is_correct" boolean NOT NULL, "points_earned" numeric, "answer" jsonb, "exam_attempt_id" integer, "question_id" integer, CONSTRAINT "PK_a3c7acfdbb35f59fc85e8cf5df0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "impersonation_logs" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "reason" text NOT NULL, "admin_id" integer, "target_user_id" integer, CONSTRAINT "PK_ec9f7dd210cd0d6226337df7781" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "questions_question_packs_question_packs" ("questions_id" integer NOT NULL, "question_packs_id" integer NOT NULL, CONSTRAINT "PK_8209bd219d11d4e90ca1aef1f42" PRIMARY KEY ("questions_id", "question_packs_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_61922f1054180650d107aca8a4" ON "questions_question_packs_question_packs" ("questions_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_67903d6b896b10bf0da504f577" ON "questions_question_packs_question_packs" ("question_packs_id") `);
        await queryRunner.query(`CREATE TABLE "students_test_groups_test_groups" ("students_id" integer NOT NULL, "test_groups_id" integer NOT NULL, CONSTRAINT "PK_f6df7d972724ca0929cba6058e5" PRIMARY KEY ("students_id", "test_groups_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b8629c593ad60eed057ca6b6e9" ON "students_test_groups_test_groups" ("students_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_1fc392e714246092353a7c542c" ON "students_test_groups_test_groups" ("test_groups_id") `);
        await queryRunner.query(`ALTER TABLE "options" ADD CONSTRAINT "FK_2bdd03245b8cb040130fe16f21d" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "classes" ADD CONSTRAINT "FK_398f3990f5da4a1efda173f576f" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exam_attempts" ADD CONSTRAINT "FK_a1ee06ef9e816f19d128918cba4" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exam_attempts" ADD CONSTRAINT "FK_5f8374c25815386c2eeb7857256" FOREIGN KEY ("exam_session_id") REFERENCES "exam_sessions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "students" ADD CONSTRAINT "FK_c1f9388912ff71471698052187e" FOREIGN KEY ("student_class_id") REFERENCES "classes"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "students" ADD CONSTRAINT "FK_aa8edc7905ad764f85924569647" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "test_groups" ADD CONSTRAINT "FK_692738e37fff1a9ea937c2750c5" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "test_groups" ADD CONSTRAINT "FK_f7914f001a5192f8647012459f3" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exam_sessions" ADD CONSTRAINT "FK_52fb92c4c9241db0c36fbe9673e" FOREIGN KEY ("test_group_id") REFERENCES "test_groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exam_sessions" ADD CONSTRAINT "FK_1589df0f0205c61e74ca2cd3a24" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exam_sessions" ADD CONSTRAINT "FK_2822a286ace25f9ce58a57c1cf0" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exams" ADD CONSTRAINT "FK_2d2614a04127ac307a39f0280f4" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exams" ADD CONSTRAINT "FK_e3f2e71a01670a6cf06c1006aa1" FOREIGN KEY ("question_pack_id") REFERENCES "question_packs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "exams" ADD CONSTRAINT "FK_990f1559338541918a5a10d5ccc" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "question_packs" ADD CONSTRAINT "FK_8b9bbedb5dfc32489994b1516ee" FOREIGN KEY ("teacher_id") REFERENCES "teachers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "question_packs" ADD CONSTRAINT "FK_8b54d9719638f09814b14c2a021" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "teachers" ADD CONSTRAINT "FK_4668d4752e6766682d1be0b346f" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_25e1cf8f41bae2f3d11f3c2a028" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "student_answers" ADD CONSTRAINT "FK_f515917cc6dad2bb064e03fecdf" FOREIGN KEY ("exam_attempt_id") REFERENCES "exam_attempts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "student_answers" ADD CONSTRAINT "FK_73364bc17fd058214277c9e9003" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "impersonation_logs" ADD CONSTRAINT "FK_6fdc35e9cb7a0f914db91fe8e81" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "impersonation_logs" ADD CONSTRAINT "FK_85bdfc139c2065f96ebeb5990b5" FOREIGN KEY ("target_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "questions_question_packs_question_packs" ADD CONSTRAINT "FK_61922f1054180650d107aca8a40" FOREIGN KEY ("questions_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "questions_question_packs_question_packs" ADD CONSTRAINT "FK_67903d6b896b10bf0da504f5775" FOREIGN KEY ("question_packs_id") REFERENCES "question_packs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "students_test_groups_test_groups" ADD CONSTRAINT "FK_b8629c593ad60eed057ca6b6e92" FOREIGN KEY ("students_id") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "students_test_groups_test_groups" ADD CONSTRAINT "FK_1fc392e714246092353a7c542ca" FOREIGN KEY ("test_groups_id") REFERENCES "test_groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "students_test_groups_test_groups" DROP CONSTRAINT "FK_1fc392e714246092353a7c542ca"`);
        await queryRunner.query(`ALTER TABLE "students_test_groups_test_groups" DROP CONSTRAINT "FK_b8629c593ad60eed057ca6b6e92"`);
        await queryRunner.query(`ALTER TABLE "questions_question_packs_question_packs" DROP CONSTRAINT "FK_67903d6b896b10bf0da504f5775"`);
        await queryRunner.query(`ALTER TABLE "questions_question_packs_question_packs" DROP CONSTRAINT "FK_61922f1054180650d107aca8a40"`);
        await queryRunner.query(`ALTER TABLE "impersonation_logs" DROP CONSTRAINT "FK_85bdfc139c2065f96ebeb5990b5"`);
        await queryRunner.query(`ALTER TABLE "impersonation_logs" DROP CONSTRAINT "FK_6fdc35e9cb7a0f914db91fe8e81"`);
        await queryRunner.query(`ALTER TABLE "student_answers" DROP CONSTRAINT "FK_73364bc17fd058214277c9e9003"`);
        await queryRunner.query(`ALTER TABLE "student_answers" DROP CONSTRAINT "FK_f515917cc6dad2bb064e03fecdf"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_25e1cf8f41bae2f3d11f3c2a028"`);
        await queryRunner.query(`ALTER TABLE "teachers" DROP CONSTRAINT "FK_4668d4752e6766682d1be0b346f"`);
        await queryRunner.query(`ALTER TABLE "question_packs" DROP CONSTRAINT "FK_8b54d9719638f09814b14c2a021"`);
        await queryRunner.query(`ALTER TABLE "question_packs" DROP CONSTRAINT "FK_8b9bbedb5dfc32489994b1516ee"`);
        await queryRunner.query(`ALTER TABLE "exams" DROP CONSTRAINT "FK_990f1559338541918a5a10d5ccc"`);
        await queryRunner.query(`ALTER TABLE "exams" DROP CONSTRAINT "FK_e3f2e71a01670a6cf06c1006aa1"`);
        await queryRunner.query(`ALTER TABLE "exams" DROP CONSTRAINT "FK_2d2614a04127ac307a39f0280f4"`);
        await queryRunner.query(`ALTER TABLE "exam_sessions" DROP CONSTRAINT "FK_2822a286ace25f9ce58a57c1cf0"`);
        await queryRunner.query(`ALTER TABLE "exam_sessions" DROP CONSTRAINT "FK_1589df0f0205c61e74ca2cd3a24"`);
        await queryRunner.query(`ALTER TABLE "exam_sessions" DROP CONSTRAINT "FK_52fb92c4c9241db0c36fbe9673e"`);
        await queryRunner.query(`ALTER TABLE "test_groups" DROP CONSTRAINT "FK_f7914f001a5192f8647012459f3"`);
        await queryRunner.query(`ALTER TABLE "test_groups" DROP CONSTRAINT "FK_692738e37fff1a9ea937c2750c5"`);
        await queryRunner.query(`ALTER TABLE "students" DROP CONSTRAINT "FK_aa8edc7905ad764f85924569647"`);
        await queryRunner.query(`ALTER TABLE "students" DROP CONSTRAINT "FK_c1f9388912ff71471698052187e"`);
        await queryRunner.query(`ALTER TABLE "exam_attempts" DROP CONSTRAINT "FK_5f8374c25815386c2eeb7857256"`);
        await queryRunner.query(`ALTER TABLE "exam_attempts" DROP CONSTRAINT "FK_a1ee06ef9e816f19d128918cba4"`);
        await queryRunner.query(`ALTER TABLE "classes" DROP CONSTRAINT "FK_398f3990f5da4a1efda173f576f"`);
        await queryRunner.query(`ALTER TABLE "options" DROP CONSTRAINT "FK_2bdd03245b8cb040130fe16f21d"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1fc392e714246092353a7c542c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b8629c593ad60eed057ca6b6e9"`);
        await queryRunner.query(`DROP TABLE "students_test_groups_test_groups"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_67903d6b896b10bf0da504f577"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_61922f1054180650d107aca8a4"`);
        await queryRunner.query(`DROP TABLE "questions_question_packs_question_packs"`);
        await queryRunner.query(`DROP TABLE "impersonation_logs"`);
        await queryRunner.query(`DROP TABLE "student_answers"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_user_type_enum"`);
        await queryRunner.query(`DROP TABLE "teachers"`);
        await queryRunner.query(`DROP TABLE "question_packs"`);
        await queryRunner.query(`DROP TABLE "exams"`);
        await queryRunner.query(`DROP TABLE "exam_sessions"`);
        await queryRunner.query(`DROP TABLE "test_groups"`);
        await queryRunner.query(`DROP TABLE "students"`);
        await queryRunner.query(`DROP TABLE "exam_attempts"`);
        await queryRunner.query(`DROP TYPE "public"."exam_attempts_status_enum"`);
        await queryRunner.query(`DROP TABLE "classes"`);
        await queryRunner.query(`DROP TABLE "schools"`);
        await queryRunner.query(`DROP TABLE "questions"`);
        await queryRunner.query(`DROP TYPE "public"."questions_question_type_enum"`);
        await queryRunner.query(`DROP TABLE "options"`);
    }

}
