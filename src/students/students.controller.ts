import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { StudentsService } from './students.service';
import { CreateStudentDto, BulkCreateStudentDto } from '../dto/student.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTeacher } from '../auth/current-teacher.decorator';
import { parse } from 'csv-parse/sync';
import * as XLSX from 'xlsx';

@ApiTags('Students')
@Controller('students')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all students for teacher' })
  async findAll(@CurrentTeacher() teacherId: string) {
    return this.studentsService.findAll(teacherId);
  }

  @Get('by-class')
  @ApiOperation({ summary: 'Get students by class' })
  async findByClass(
    @Query('class') className: string,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.studentsService.findByClass(teacherId, className);
  }

  @Get('by-teacher/:teacherId')
  @ApiOperation({ summary: 'Get students by teacher ID (public)' })
  async findByTeacherId(@Param('teacherId') teacherId: string) {
    return this.studentsService.findByTeacherId(teacherId);
  }

  @Post()
  @ApiOperation({ summary: 'Create new student' })
  async create(
    @Body() createDto: CreateStudentDto,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.studentsService.create(teacherId, createDto);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Create multiple students' })
  async bulkCreate(
    @Body() bulkDto: BulkCreateStudentDto,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.studentsService.bulkCreate(teacherId, bulkDto.students);
  }

  @Post('import-csv')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Import students from CSV' })
  async importCSV(
    @UploadedFile() file: Express.Multer.File,
    @CurrentTeacher() teacherId: string,
  ) {
    const text = file.buffer.toString('utf-8');
    const records = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const students = records
      .filter((r) => r.Nama && r.Kelas)
      .map((r) => ({
        name: r.Nama,
        class: r.Kelas,
      }));

    return this.studentsService.bulkCreate(teacherId, students);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete student' })
  async remove(@Param('id') id: string, @CurrentTeacher() teacherId: string) {
    return this.studentsService.remove(id, teacherId);
  }

  @Delete('bulk')
  @ApiOperation({ summary: 'Delete multiple students' })
  async bulkDelete(
    @Body() body: { ids: string[] },
    @CurrentTeacher() teacherId: string,
  ) {
    return this.studentsService.bulkDelete(body.ids, teacherId);
  }
}
