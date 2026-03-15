import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ExamsService } from './exams.service';
import { CreateExamDto, UpdateExamStatusDto } from '../dto/exam.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTeacher } from '../auth/current-teacher.decorator';

@ApiTags('Exams')
@Controller('exams')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all exams for teacher' })
  async findAll(@CurrentTeacher() teacherId: string) {
    return this.examsService.findAll(teacherId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get exam by ID' })
  async findOne(@Param('id') id: string, @CurrentTeacher() teacherId: string) {
    return this.examsService.findOne(id, teacherId);
  }

  @Post()
  @ApiOperation({ summary: 'Create new exam' })
  async create(
    @Body() createDto: CreateExamDto,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.examsService.create(createDto, teacherId);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update exam status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateExamStatusDto,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.examsService.updateStatus(id, updateDto.status, teacherId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete exam' })
  async remove(@Param('id') id: string, @CurrentTeacher() teacherId: string) {
    return this.examsService.remove(id, teacherId);
  }

  @Get(':id/questions')
  @ApiOperation({ summary: 'Get exam questions for student' })
  async getExamQuestions(@Param('id') id: string) {
    return this.examsService.getExamQuestions(id);
  }
}
