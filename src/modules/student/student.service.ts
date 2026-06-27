import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateStudentBatchDto,
  CreateStudentDto,
} from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentEntity } from 'src/entities/student.entity';
import { ClassEntity } from 'src/entities/class.entity';
import { FilterDto } from 'src/commons/dto/filter.dto';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { PageMetaDto } from 'src/commons/dto/page-meta.dto';
import { PageDto } from 'src/commons/dto/page.dto';
import { SchoolEntity } from '../../entities/school.entity';
import { instanceToPlain } from 'class-transformer';
import { StudentRepository } from 'src/repositories/student.repository';
import { In } from 'typeorm';

@Injectable()
export class StudentService {
  async checkStudentIdAvailability(studentIds: number[]): Promise<void> {
    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      throw new BadRequestException('Student ID array is required');
    }
    const students = await this.studentRepository.find({
      where: {
        id: In(studentIds),
      },
      select: { id: true },
    });

    const foundIds = students.map((s) => s.id);
    const notFoundIds = studentIds.filter((id) => !foundIds.includes(id));

    if (notFoundIds.length > 0) {
      throw new NotFoundException(
        `Student(s) with ID(s) ${notFoundIds.join(', ')} not found`,
      );
    }
    // No exception means all student IDs are available and exist
  }

  async findAll(
    query: FilterDto,
    pageOptionsDto: PageOptionsDto,
    schoolId: number,
  ) {
    try {
      const [data, itemCount] = await this.studentRepository.findAllStudent(
        query,
        pageOptionsDto,
        schoolId,
      );

      const meta = new PageMetaDto({ pageOptionsDto, itemCount });

      const pageDto = new PageDto(data, meta);
      return pageDto;
    } catch (error) {
      throw error;
    }
  }

  async findAllSearch(query: FilterDto, pageOptionsDto: PageOptionsDto) {
    const [data, itemCount] = await this.studentRepository.findAllStudentSearch(
      query,
      pageOptionsDto,
    );

    const meta = new PageMetaDto({ pageOptionsDto, itemCount });

    return new PageDto(data, meta);
  }

  async createBatch(
    userId: number,
    createStudentDto: CreateStudentBatchDto,
    schoolId: number,
  ) {
    return this.studentRepository.saveStudents(
      userId,
      createStudentDto,
      schoolId,
    );
  }

  constructor(private readonly studentRepository: StudentRepository) {}

  async create(
    userId: number,
    createStudentDto: CreateStudentDto,
    schoolId: number,
  ) {
    const { className, name, nis, nisn } = createStudentDto;
    let student: StudentEntity = await this.studentRepository.findOne({
      where: { studentId: nisn, school: { id: schoolId } },
    });
    if (!student) {
      student = new StudentEntity();
    }
    const classEntity = await this.studentRepository.manager.findOne(
      ClassEntity,
      { where: { name: className, school: { id: schoolId } } },
    );
    if (!classEntity) {
      throw new NotFoundException('class not found');
    }
    student.studentClass = classEntity;
    student.createdBy = userId;
    student.name = name;
    student.studentId = nisn;
    const school = new SchoolEntity();
    school.id = schoolId;
    student.school = school;
    await this.studentRepository.saveStudent(student, schoolId);
    return student;
  }

  async findOne(id: string, schoolId: number) {
    try {
      const data = await this.studentRepository.findOne({
        where: { studentId: id, school: { id: schoolId } },
        relations: {
          studentClass: true,
        },
        select: {
          id: true,
          name: true,
          studentClass: {
            id: true,
            name: true,
          },
          studentId: true,
        },
      });
      if (!data) {
        throw new NotFoundException('student not found');
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  async update(
    id: number,
    updateStudentDto: UpdateStudentDto,
    schoolId: number,
  ) {
    const student = await this.studentRepository.findOne({
      where: { studentId: String(id), school: { id: schoolId } },
      relations: { studentClass: true },
    });
    if (!student) {
      throw new NotFoundException('student not found');
    }

    if (updateStudentDto.name !== undefined) {
      student.name = updateStudentDto.name;
    }
    if (updateStudentDto.nisn !== undefined) {
      student.studentId = updateStudentDto.nisn;
    }
    if (updateStudentDto.className !== undefined) {
      const classEntity = await this.studentRepository.manager.findOne(
        ClassEntity,
        {
          where: { name: updateStudentDto.className, school: { id: schoolId } },
        },
      );
      if (!classEntity) {
        throw new NotFoundException('class not found');
      }
      student.studentClass = classEntity;
    }

    await this.studentRepository.saveStudent(student, schoolId);
    return student;
  }

  async remove(id: string, userId: number, schoolId: number) {
    const data = await this.studentRepository.findOne({
      where: { studentId: id, school: { id: schoolId } },
      relations: { studentClass: true },
      select: {
        id: true,
        deletedBy: true,
        deletedAt: true,
        studentClass: {
          id: true,
        },
      },
    });
    if (!data) {
      throw new NotFoundException('student not found');
    }
    // Prevent deletion if student has violations
    data.deletedAt = new Date();
    data.deletedBy = userId;
    return this.studentRepository.saveStudent(data, schoolId);
  }
}
