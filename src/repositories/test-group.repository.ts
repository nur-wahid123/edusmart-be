import { Injectable } from "@nestjs/common";
import { PageOptionsDto } from "src/commons/dto/page-option.dto";
import { QueryDateRangeDto } from "src/commons/dto/query-daterange.dto";
import { TestGroupEntity } from "src/entities/test-group.entity";
import { QueryTestGroupDto } from "src/modules/test-group/dto/query-test-group.dto";
import { DataSource, Repository } from "typeorm";

@Injectable()
export class TestGroupRepository extends Repository<TestGroupEntity>{
    async saveTG(testGroup: TestGroupEntity): Promise<TestGroupEntity> {
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        const savedTestGroup = await queryRunner.manager.save(TestGroupEntity, testGroup);
        await queryRunner.commitTransaction();
        return savedTestGroup;
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }
    }
    constructor(private readonly dataSource: DataSource){
        super(TestGroupEntity, dataSource.createEntityManager())
    }

    async findAll(
        query: QueryTestGroupDto,
        pageOptionsDto: PageOptionsDto, 
        dateRange: QueryDateRangeDto,
      ) {
        const qb = this.dataSource
        .createQueryBuilder(TestGroupEntity, 'testGroup')
        .leftJoin('testGroup.students', 'students')
        .leftJoin('testGroup.teacher', 'teacher')
        .andWhere('testGroup.deletedAt IS NULL')
        .select([
          'testGroup.id',
          'testGroup.name',
          'students.id',
          'students.name',
          'teacher.id',
          'teacher.nip',
          'teacher.specificMastery',
          'teacher.createdAt',
          'teacher.updatedAt',
        ]);
    
      if (query.search) {
        qb.andWhere('lower(testGroup.name) like lower(:search)', {
          search: `%${query.search}%`,
        });
      }
    
      if (dateRange?.startDate) {
        qb.andWhere('teacher.createdAt >= :startDate', {
          startDate: dateRange.startDate,
        });
      }
      if (dateRange?.finishDate) {
        qb.andWhere('teacher.createdAt <= :finishDate', {
          finishDate: dateRange.finishDate,
        });
      }
    
      qb.skip(pageOptionsDto.skip).take(pageOptionsDto.take);
    
      return qb.getManyAndCount();
    
      }
    
    async checkTestGroupNameAvailability(name: string, school_id: number): Promise<void> {
      const existing = await this.findOne({
        where: {
          name,
          schoolId: school_id,
        },
        select: ["id"],
      });
      if (existing) {
        throw new Error(`Test group name "${name}" already exists in this school.`);
      }
    }
    
}