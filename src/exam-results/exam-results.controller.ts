import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
  Res,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { ExamResultsService } from './exam-results.service';
import { CreateExamResultDto, UpdateExamResultDto, SubmitExamDto } from '../dto/exam-result.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTeacher } from '../auth/current-teacher.decorator';

@ApiTags('Exam Results')
@Controller('exam-results')
export class ExamResultsController {
  constructor(private readonly examResultsService: ExamResultsService) {}

  @Post()
  @ApiOperation({ summary: 'Create exam result (student)' })
  async create(@Body() createDto: CreateExamResultDto) {
    return this.examResultsService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update exam result (save answers)' })
  async update(@Param('id') id: string, @Body() updateDto: UpdateExamResultDto) {
    return this.examResultsService.update(id, updateDto);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Submit exam' })
  async submit(@Param('id') id: string, @Body() submitDto: SubmitExamDto) {
    return this.examResultsService.submit(id, submitDto);
  }

  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get exam results for student' })
  async findByStudent(@Param('studentId') studentId: string) {
    return this.examResultsService.findByStudent(studentId);
  }

  @Get('exam/:examId')
  @ApiOperation({ summary: 'Get exam results for exam' })
  async findByExam(@Param('examId') examId: string) {
    return this.examResultsService.findByExam(examId);
  }

  @Get('teacher/:teacherId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all exam results for teacher' })
  async findByTeacher(@Param('teacherId') teacherId: string, @CurrentTeacher() currentTeacherId: string) {
    if (teacherId !== currentTeacherId) {
      throw new ForbiddenException('Access denied');
    }
    return this.examResultsService.findByTeacher(teacherId);
  }

  @Post(':id/force-submit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Force submit exam (teacher)' })
  async forceSubmit(@Param('id') id: string, @CurrentTeacher() teacherId: string) {
    return this.examResultsService.forceSubmit(id, teacherId);
  }

  @Get('export/:examId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Export exam results to Excel' })
  async exportToExcel(@Param('examId') examId: string, @Res() res: Response, @CurrentTeacher() teacherId: string) {
    const buffer = await this.examResultsService.exportToExcel(examId, teacherId);
    res.setHeader('Content-Type', 'application/vnd.ms-excel');
    res.setHeader('Content-Disposition', `attachment; filename=exam_results_${examId}.xls`);
    res.send(buffer);
  }

  @Delete('exam/:examId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete all results for exam' })
  async deleteByExam(@Param('examId') examId: string, @CurrentTeacher() teacherId: string) {
    return this.examResultsService.deleteByExam(examId, teacherId);
  }
}
