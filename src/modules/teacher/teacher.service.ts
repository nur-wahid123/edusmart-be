import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { QueryDateRangeDto } from 'src/commons/dto/query-daterange.dto';
import { QueryTeacherDto } from './dto/query-teacher.dto';
import { TeacherRepository } from 'src/repositories/teacher.repository';
import { DataSource } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';
import { UserService } from '../user/user.service';
import { PageMetaDto } from 'src/commons/dto/page-meta.dto';
import { PageDto } from 'src/commons/dto/page.dto';

@Injectable()
export class TeacherService {
    
  async updateTeacher(
    id: string,
    userId: number,
    updatedData: Partial<CreateTeacherDto>,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const teacher = await queryRunner.manager.findOne(this.teacherRepository.target, {
        where: { id: +id },
        relations: { user: true },
      });

      if (!teacher) {
        throw new BadRequestException('Teacher not found');
      }

      let isChanged = false;

      if (
        updatedData.username &&
        updatedData.username !== teacher.user.username
      ) {
        const existingUser = await this.userService.findUserByUsername(
          updatedData.username,
        );
        if (existingUser) {
          throw new BadRequestException('Username already exists');
        }
        teacher.user.username = updatedData.username;
        isChanged = true;
      }

      if (updatedData.name !== undefined && updatedData.name !== teacher.user.name) {
        teacher.user.name = updatedData.name;
        isChanged = true;
      }
      if (updatedData.email !== undefined && updatedData.email !== teacher.user.email) {
        teacher.user.email = updatedData.email;
        isChanged = true;
      }
      if (updatedData.nip !== undefined && updatedData.nip !== teacher.nip) {
        teacher.nip = updatedData.nip;
        isChanged = true;
      }
      if (updatedData.specificMastery !== undefined && updatedData.specificMastery !== teacher.specificMastery) {
        teacher.specificMastery = updatedData.specificMastery;
        isChanged = true;
      }

      if (isChanged) {
        teacher.updatedBy = userId;
        teacher.updatedAt = new Date();
        await queryRunner.manager.save(teacher.user);
        await queryRunner.manager.save(teacher);
      }

      await queryRunner.commitTransaction();
      return teacher;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  
  constructor(
    private readonly userService: UserService,
    private readonly teacherRepository: TeacherRepository,
    private readonly dataSource: DataSource,
  ) {}

  async removeAll(schoolId: number) {
    // Remove all teachers under a specific school
    return await this.teacherRepository
      .createQueryBuilder()
      .delete()
      .where('school_id = :schoolId', { schoolId })
      .execute();
  }

  async remove(schoolId: number, teacherId: number, userId: number) {
    // Remove a teacher by id, filtered by school
    return await this.teacherRepository
      .createQueryBuilder()
      .delete()
      .where('id = :teacherId', { teacherId })
      .andWhere('school_id = :schoolId', { schoolId })
      .execute();
  }

  async findOne(teacherId: number, schoolId: number) {
    // Return a teacher by id and schoolId
    return await this.teacherRepository.findOne({
      where: {
        id: teacherId,
        user: { schoolId: schoolId },
      },
      relations: { user: true },
    });
  }

  async findAll(
    query: QueryTeacherDto,
    pageOptionsDto: PageOptionsDto,
    dateRange: QueryDateRangeDto,
    schoolId: number,
  ) {
    // Find all teachers by filter, schoolId, pagination, and optional dates
    const qb = this.teacherRepository
      .createQueryBuilder('teacher')
      .leftJoin('teacher.user', 'user')
      .where('user.school_id = :schoolId', { schoolId })
      .andWhere('teacher.deletedAt IS NULL')
      .select([
        'teacher.id',
        'teacher.nip',
        'teacher.specificMastery',
        'teacher.createdAt',
        'teacher.updatedAt',
        'user.name',
      ]);

    if (query.search) {
      qb.andWhere('lower(user.name) like lower(:search)', {
        search: `%${query.search}%`,
      });
    }
    if (query.specificMastery) {
      qb.andWhere('teacher.specificMastery = :specificMastery', {
        specificMastery: query.specificMastery,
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

    const [data, itemCount] = await qb.getManyAndCount();

    const meta = new PageMetaDto({ pageOptionsDto, itemCount });
    const pagedto = new PageDto(data, meta);
    return pagedto;
  }

  async createTeacher(
    userId: number,
    body: CreateTeacherDto,
    schoolId: number,
  ) {
    // Create new teacher (associating with a school and a user who created)
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const manager = queryRunner.manager;
      // 1. Create the user record first
      const existsUser = await manager.findOne(UserEntity, {
        where: { username: body.username },
      });
      if (existsUser)
        throw new BadRequestException('username has already used');
      const hashedPassword = await this.userService.generatePassword(
        body.password,
      );
      const user = manager.create(UserEntity, {
        name: body.name,
        username: body.username,
        email: body.email,
        password: hashedPassword, // NOTE: Hash this if that's the convention
        schoolId: schoolId,
        // school: {id: schoolId},
        userType: UserTypeEnum.TEACHER,
        createdBy: userId,
      });
      const savedUser = await manager.save(user);

      // 2. Create the teacher entity next, and link to the user
      const teacher = this.teacherRepository.create({
        nip: body.nip,
        specificMastery: body.specificMastery,
        user: savedUser,
        createdBy: userId,
      });
      const savedTeacher = await manager.save(teacher);

      await queryRunner.commitTransaction();
      return savedTeacher;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
