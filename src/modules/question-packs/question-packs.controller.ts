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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTeacher } from '../auth/current-teacher.decorator';
import { CreateQuestionPackDto } from 'src/dto/question.dto';
import { Payload } from 'src/commons/decorators/payload.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';

@ApiTags('Question Packs')
@Controller('question-packs')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class QuestionPacksController {
  constructor(private readonly questionPacksService: QuestionPacksService) {}

  
    @Post("create")
    @ApiOperation({ summary: 'Create new question pack' })
    async create(
      @Body() createDto: CreateQuestionPackDto,
      @Payload() payload: JwtPayload,
    ) {
      return this.questionPacksService.create(createDto, payload.sub);
    }
}
