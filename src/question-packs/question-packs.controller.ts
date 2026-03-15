import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { QuestionPacksService } from './question-packs.service';
import { CreateQuestionPackDto, UpdateQuestionPackDto, ImportQuestionsDto } from '../dto/question.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTeacher } from '../auth/current-teacher.decorator';

@ApiTags('Question Packs')
@Controller('question-packs')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class QuestionPacksController {
  constructor(private readonly questionPacksService: QuestionPacksService) {}

  @Get()
  @ApiOperation({ summary: 'Get all question packs for teacher' })
  async findAll(@CurrentTeacher() teacherId: string) {
    return this.questionPacksService.findAll(teacherId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get question pack by ID' })
  async findOne(@Param('id') id: string, @CurrentTeacher() teacherId: string) {
    return this.questionPacksService.findOne(id, teacherId);
  }

  @Post()
  @ApiOperation({ summary: 'Create new question pack' })
  async create(
    @Body() createDto: CreateQuestionPackDto,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.questionPacksService.create(createDto, teacherId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update question pack' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateQuestionPackDto,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.questionPacksService.update(id, updateDto, teacherId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete question pack' })
  async remove(@Param('id') id: string, @CurrentTeacher() teacherId: string) {
    return this.questionPacksService.remove(id, teacherId);
  }

  @Post('import-text')
  @ApiOperation({ summary: 'Import questions from text' })
  async importFromText(
    @Body() importDto: ImportQuestionsDto,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.questionPacksService.importFromText(importDto, teacherId);
  }

  @Post('import-file')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Import questions from file' })
  async importFromFile(
    @UploadedFile() file: Express.Multer.File,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.questionPacksService.importFromFile(file, teacherId);
  }

  @Post('generate-ai')
  @ApiOperation({ summary: 'Generate questions using AI' })
  async generateAI(
    @Body() generateDto: any,
    @CurrentTeacher() teacherId: string,
  ) {
    return this.questionPacksService.generateAI(generateDto, teacherId);
  }
}
