import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exam } from '../entities/exam.entity';
import { CreateExamDto } from '../dto/exam.dto';
import { QuestionPacksService } from '../question-packs/question-packs.service';

@Injectable()
export class ExamsService {
  constructor(
    @InjectRepository(Exam)
    private examRepository: Repository<Exam>,
    private questionPacksService: QuestionPacksService,
  ) {}

  async findAll(teacherId: string) {
    return this.examRepository.find({
      where: { teacherId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, teacherId: string) {
    const exam = await this.examRepository.findOne({ where: { id } });
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    if (exam.teacherId !== teacherId) {
      throw new ForbiddenException('Access denied');
    }
    return exam;
  }

  async create(createDto: CreateExamDto, teacherId: string) {
    // Calculate total question count from structure
    let totalQuestionCount = 0;
    const structure = createDto.structure.map((config, idx) => {
      totalQuestionCount += config.count;
      return {
        groupId: idx,
        packId: config.packId,
        count: config.count,
        // packName: config.packName || 'Unknown',
      };
    });

    const exam = this.examRepository.create({
      name: createDto.name,
      structure,
      questionCount: totalQuestionCount,
      targetClasses: createDto.targetClasses,
      duration: createDto.duration,
      useQuestionTimer: createDto.useQuestionTimer || false,
      status: 'waiting',
      teacherId,
    });
    return this.examRepository.save(exam);
  }

  async updateStatus(id: string, status: string, teacherId: string) {
    const exam = await this.findOne(id, teacherId);
    exam.status = status;
    return this.examRepository.save(exam);
  }

  async remove(id: string, teacherId: string) {
    const exam = await this.findOne(id, teacherId);
    await this.examRepository.remove(exam);
    return { message: 'Exam deleted' };
  }

  async getExamQuestions(id: string) {
    const exam = await this.examRepository.findOne({ where: { id } });
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    if (exam.status !== 'active') {
      throw new ForbiddenException('Exam is not active');
    }

    // Load questions from packs based on structure
    const allQuestions: any[] = [];
    for (const rule of exam.structure) {
      const pack = await this.questionPacksService.findOne(rule.packId, exam.teacherId);
      if (pack && pack.questions) {
        const taggedQuestions = pack.questions.map((q: any) => ({
          ...q,
          _groupId: rule.groupId,
        }));
        allQuestions.push(...taggedQuestions);
      }
    }

    // Shuffle and select questions based on structure
    const selectedQuestions: any[] = [];
    const groupedQuestions: Record<number, any[]> = {};
    allQuestions.forEach((q: any) => {
      if (!groupedQuestions[q._groupId]) {
        groupedQuestions[q._groupId] = [];
      }
      groupedQuestions[q._groupId].push(q);
    });

    exam.structure.forEach((rule) => {
      const groupQuestions = groupedQuestions[rule.groupId] || [];
      const shuffled = this.shuffleArray([...groupQuestions]);
      selectedQuestions.push(...shuffled.slice(0, rule.count));
    });

    // Final shuffle
    const finalQuestions = this.shuffleArray(selectedQuestions).map((q: any) => {
      if (q.type === 'matching') {
        const pairs = q.pairs || [];
        const rights = pairs.map((p) => p.right);
        return {
          ...q,
          shuffledRightOptions: this.shuffleArray([...rights]),
        };
      }
      if (q.type !== 'matching' && q.options) {
        return {
          ...q,
          options: this.shuffleArray([...q.options]),
        };
      }
      return q;
    });

    return {
      ...exam,
      questions: finalQuestions,
    };
  }

  private shuffleArray<T>(array: T[]): T[] {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  }
}
