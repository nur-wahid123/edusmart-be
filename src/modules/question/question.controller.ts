import { Body, Controller, Post } from '@nestjs/common';
import { QuestionService } from './question.service';
import { Payload } from 'src/commons/decorators/payload.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { CreateQuestionDto } from './dto/create-question.dto';
import { GenerateQuestionDto } from './dto/generate-question.dto';

@Controller('question')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  @Post("create")
  createQuestion(@Body() createQuestionDto: CreateQuestionDto, @Payload() payload: JwtPayload){
    return this.questionService.createQuestion(createQuestionDto, payload)
  }

  @Post("generate-gemini")
  async generateQuestion(@Body() generateQuestionDto: GenerateQuestionDto, @Payload() payload: JwtPayload) {
    return await this.questionService.generateGeminiQuestion(generateQuestionDto, payload)
  }

  @Post("generate-groq")
  async generateGroqQuestion(@Body() generateQuestionDto: GenerateQuestionDto, @Payload() payload: JwtPayload) {
    return await this.questionService.generateGroqQuestion(generateQuestionDto, payload)
  }
  
}
