import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Student } from '../entities/student.entity';
import { CreateStudentDto } from '../dto/student.dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async create(teacherId: string, createStudentDto: CreateStudentDto) {
    const student = this.studentRepository.create({
      ...createStudentDto,
      teacherId,
    });
    return await this.studentRepository.save(student);
  }

  async findAll(teacherId: string) {
    return await this.studentRepository.find({
      where: { teacherId },
      order: { name: 'ASC' },
    });
  }

  async findByClass(teacherId: string, className: string) {
    return await this.studentRepository.find({
      where: { teacherId, class: className },
      order: { name: 'ASC' },
    });
  }

  async findByTeacherId(teacherId: string) {
    return await this.studentRepository.find({
      where: { teacherId },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string, teacherId: string) {
    const student = await this.studentRepository.findOne({
      where: { id, teacherId },
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }
    return student;
  }

  async remove(id: string, teacherId: string) {
    const student = await this.findOne(id, teacherId);
    await this.studentRepository.remove(student);
    return { message: 'Student deleted' };
  }

  async bulkCreate(teacherId: string, students: CreateStudentDto[]) {
    const studentEntities = students.map(s =>
      this.studentRepository.create({ ...s, teacherId }),
    );
    return await this.studentRepository.save(studentEntities);
  }

  async bulkDelete(ids: string[], teacherId: string) {
    const students = await this.studentRepository.find({
      where: { id: In(ids), teacherId },
    });
    await this.studentRepository.remove(students);
    return { message: `${students.length} students deleted` };
  }
}
