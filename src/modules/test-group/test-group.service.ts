import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpdateTestGroupDto } from './dto/update-test-group.dto';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { QueryDateRangeDto } from 'src/commons/dto/query-daterange.dto';
import { QueryTestGroupDto } from './dto/query-test-group.dto';
import { CreateTestGroupDto } from './dto/create-test-group.dto';
import { TestGroupRepository } from 'src/repositories/test-group.repository';
import { TestGroupEntity } from 'src/entities/test-group.entity';
import { StudentService } from '../student/student.service';
import { TeacherEntity } from 'src/entities/teacher.entity';
import { StudentEntity } from 'src/entities/student.entity';
import { PageMetaDto } from 'src/commons/dto/page-meta.dto';
import { PageDto } from 'src/commons/dto/page.dto';

@Injectable()
export class TestGroupService {
  constructor(
    private readonly testGroupRepository: TestGroupRepository,
    private readonly studentService: StudentService,
  ) {}

  async createTestGroups(
    userId: number,
    school_id: number,
    createTestGroupDto: CreateTestGroupDto,
  ): Promise<TestGroupEntity> {
    const { name, studentIds } = createTestGroupDto;
    await this.studentService.checkStudentIdAvailability(studentIds);
    await this.testGroupRepository.checkTestGroupNameAvailability(
      name,
      school_id,
    );
    const testGroup = new TestGroupEntity();
    testGroup.name = name;
    testGroup.teacher = { id: userId } as TeacherEntity;
    const students = studentIds.map((i) => {
      const std = new StudentEntity();
      std.id = i;
      return std;
    });
    testGroup.students = students;
    return this.testGroupRepository.saveTG(testGroup);
  }

  async findAll(
    query: QueryTestGroupDto,
    pageOptionsDto: PageOptionsDto,
    dateRange: QueryDateRangeDto,
  ) {
    const [data, itemCount] = await this.testGroupRepository.findAll(
      query,
      pageOptionsDto,
      dateRange,
    );
    const meta = new PageMetaDto({ pageOptionsDto, itemCount });
    const pagedto = new PageDto(data, meta);
    return pagedto;
  }

  async findOne(id: string, sub: number): Promise<TestGroupEntity> {
    const testGroup = await this.testGroupRepository.findOne({
      where: { id: +id },
      relations: ['students', 'teacher'],
    });
    if (!testGroup) {
      throw new NotFoundException(`Test group with id ${id} not found`);
    }
    // Optionally check if `sub` matches the teacher id
    if (testGroup.teacher && testGroup.teacher.id !== sub) {
      throw new BadRequestException(
        'You do not have access to this test group.',
      );
    }
    return testGroup;
  }

  async update(
    id: string,
    sub: number,
    updateTestGroupDto: UpdateTestGroupDto,
  ): Promise<TestGroupEntity> {
    const testGroup = await this.testGroupRepository.findOne({
      where: { id: +id },
      relations: ['teacher'],
    });
    if (!testGroup) {
      throw new NotFoundException(`Test group with id ${id} not found`);
    }
    if (testGroup.teacher && testGroup.teacher.id !== sub) {
      throw new BadRequestException(
        'You do not have permission to update this test group.',
      );
    }

    // Only updating name and students for now
    if (updateTestGroupDto.name && updateTestGroupDto.name !== testGroup.name) {
      await this.testGroupRepository.checkTestGroupNameAvailability(
        updateTestGroupDto.name,
        testGroup.schoolId,
      );
      testGroup.name = updateTestGroupDto.name;
    }
    if (
      updateTestGroupDto.studentIds &&
      Array.isArray(updateTestGroupDto.studentIds)
    ) {
      await this.studentService.checkStudentIdAvailability(
        updateTestGroupDto.studentIds,
      );
      testGroup.students = updateTestGroupDto.studentIds.map((id) => {
        const std = new StudentEntity();
        std.id = id;
        return std;
      });
    }
    testGroup.updatedBy = sub;
    return this.testGroupRepository.saveTG(testGroup);
  }

  async remove(id: string, sub: number): Promise<{ message: string }> {
    const testGroup = await this.testGroupRepository.findOne({
      where: { id: +id },
      relations: ['teacher'],
    });
    if (!testGroup) {
      throw new NotFoundException(`Test group with id ${id} not found`);
    }
    if (testGroup.teacher && testGroup.teacher.id !== sub) {
      throw new BadRequestException(
        'You do not have permission to delete this test group.',
      );
    }
    // Soft delete: set deletedAt
    testGroup['deletedAt'] = new Date();
    testGroup.deletedBy = sub;
    await this.testGroupRepository.save(testGroup);
    return { message: 'Test group deleted successfully.' };
  }
}
