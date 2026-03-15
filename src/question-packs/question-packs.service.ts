import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionPack } from '../entities/question-pack.entity';
import { CreateQuestionPackDto, UpdateQuestionPackDto, ImportQuestionsDto } from '../dto/question.dto';
import { MinioService } from '../minio/minio.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class QuestionPacksService {
  constructor(
    @InjectRepository(QuestionPack)
    private questionPackRepository: Repository<QuestionPack>,
    private minioService: MinioService,
    private configService: ConfigService,
  ) {}

  async findAll(teacherId: string) {
    return this.questionPackRepository.find({
      where: { teacherId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, teacherId: string) {
    const pack = await this.questionPackRepository.findOne({ where: { id } });
    if (!pack) {
      throw new NotFoundException('Question pack not found');
    }
    if (pack.teacherId !== teacherId) {
      throw new ForbiddenException('Access denied');
    }
    return pack;
  }

  async create(createDto: CreateQuestionPackDto, teacherId: string) {
    const pack = this.questionPackRepository.create({
      ...createDto,
      teacherId,
    });
    return this.questionPackRepository.save(pack);
  }

  async update(id: string, updateDto: UpdateQuestionPackDto, teacherId: string) {
    const pack = await this.findOne(id, teacherId);
    Object.assign(pack, updateDto);
    return this.questionPackRepository.save(pack);
  }

  async remove(id: string, teacherId: string) {
    const pack = await this.findOne(id, teacherId);
    await this.questionPackRepository.remove(pack);
    return { message: 'Question pack deleted' };
  }

  async importFromText(importDto: ImportQuestionsDto, teacherId: string) {
    // This would call an AI service to parse text and generate questions
    // For now, return a placeholder
    const questions = []; // AI parsing logic here
    const pack = this.questionPackRepository.create({
      name: `Import: ${importDto.text.substring(0, 30)}...`,
      questions,
      level: 'Mixed',
      teacherId,
    });
    return this.questionPackRepository.save(pack);
  }

  async importFromFile(file: Express.Multer.File, teacherId: string) {
    // Handle file upload and parsing
    // Upload to MinIO if needed
    const filePath = await this.minioService.uploadFile(file, 'imports');
    // Parse file and extract questions
    const questions = []; // File parsing logic here
    const pack = this.questionPackRepository.create({
      name: `Import: ${file.originalname}`,
      questions,
      level: 'Mixed',
      teacherId,
    });
    return this.questionPackRepository.save(pack);
  }

  async generateAI(generateDto: any, teacherId: string) {
    // Call AI service to generate questions
    const apiKey = this.configService.get('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    const prompt = `Buatkan ${generateDto.count} soal tentang "${generateDto.topic}" untuk siswa ${generateDto.level} ${generateDto.specificClass}.`;
    
    // Make API call to Gemini
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      },
    );

    const data = await response.json();
    let text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    text = text.trim().replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '');
    const questions = JSON.parse(text);

    const pack = this.questionPackRepository.create({
      name: `${generateDto.topic} (${generateDto.level} ${generateDto.specificClass}) - AI`,
      questions,
      level: `${generateDto.level} ${generateDto.specificClass}`,
      teacherId,
    });
    return this.questionPackRepository.save(pack);
  }
}
