import { MigrationInterface, QueryRunner } from "typeorm";

export class AddImageRelatedTables1781152486303 implements MigrationInterface {
    name = 'AddImageRelatedTables1781152486303'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "image_links" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, CONSTRAINT "PK_26ff059fa2ca77f3c96546207e8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "images" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" integer, "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "updated_by" integer, "deleted_at" TIMESTAMP WITH TIME ZONE, "deleted_by" integer, "id" SERIAL NOT NULL, "original_name" character varying NOT NULL, "key" character varying NOT NULL, "mimetype" character varying NOT NULL, "size" integer NOT NULL, "image_link_id" integer NOT NULL, CONSTRAINT "PK_1fe148074c6a1a91b63cb9ee3c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "images" ADD CONSTRAINT "FK_2f4af0bd6f628e0443fc4c21529" FOREIGN KEY ("image_link_id") REFERENCES "image_links"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "images" DROP CONSTRAINT "FK_2f4af0bd6f628e0443fc4c21529"`);
        await queryRunner.query(`DROP TABLE "images"`);
        await queryRunner.query(`DROP TABLE "image_links"`);
    }

}
