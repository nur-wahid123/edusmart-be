import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { TeacherEntity } from 'src/entities/teacher.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class TeacherRepository extends Repository<TeacherEntity> {
  constructor(private readonly datasource: DataSource) {
    super(TeacherEntity, datasource.createEntityManager());
  }
  async saveTeacher(teachers: TeacherEntity) {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      await queryRunner.manager.save(teachers);
      await queryRunner.commitTransaction();
      return teachers;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.log(error);
      throw new InternalServerErrorException('internal server error');
    } finally {
      await queryRunner.release();
    }
  }
  async saveTeachers(teachers: TeacherEntity[]) {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      await queryRunner.manager.save(teachers);
      await queryRunner.commitTransaction();
      return teachers;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.log(error);
      throw new InternalServerErrorException('internal server error');
    } finally {
      await queryRunner.release();
    }
  }
}
