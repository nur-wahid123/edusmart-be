import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExamResult } from '../entities/exam-result.entity';
import { CreateExamResultDto, UpdateExamResultDto, SubmitExamDto } from '../dto/exam-result.dto';
import * as XLSX from 'xlsx';

@Injectable()
export class ExamResultsService {
  constructor(
    @InjectRepository(ExamResult)
    private examResultRepository: Repository<ExamResult>,
  ) {}

  async create(createDto: CreateExamResultDto) {
    // Check if result already exists
    const existing = await this.examResultRepository.findOne({
      where: {
        studentId: createDto.studentId,
        examId: createDto.examId,
      },
    });

    if (existing) {
      return existing;
    }

    const result = this.examResultRepository.create({
      ...createDto,
      status: 'in_progress',
      answers: {},
      violationCount: 0,
    });
    return this.examResultRepository.save(result);
  }

  async update(id: string, updateDto: UpdateExamResultDto) {
    const result = await this.examResultRepository.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Exam result not found');
    }
    if (result.status === 'completed') {
      throw new ForbiddenException('Exam already submitted');
    }

    Object.assign(result, updateDto);
    return this.examResultRepository.save(result);
  }

  async submit(id: string, submitDto: SubmitExamDto) {
    const result = await this.examResultRepository.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Exam result not found');
    }
    if (result.status === 'completed') {
      return result;
    }

    const questions = result.questions || [];
    let correctCount = 0;
    const detailedAnswers = questions.map((q, idx) => {
      const userAns = result.answers[idx];
      let isCorrect = false;
      let displayAns = '-';

      if (q.type === 'multiple_choice') {
        const correctSet = new Set(q.correctIndices || []);
        const userSet = new Set(userAns || []);
        isCorrect =
          correctSet.size === userSet.size &&
          [...correctSet].every((x) => userSet.has(x));
        displayAns = (userAns || []).map((i) => q.options[i]).join(', ');
      } else if (q.type === 'matching') {
        const userPairs = userAns || {};
        let allMatch = true;
        if (!userPairs || Object.keys(userPairs).length !== q.pairs.length) {
          allMatch = false;
        } else {
          q.pairs.forEach((pair, pIdx) => {
            if (userPairs[pIdx] !== pair.right) allMatch = false;
          });
        }
        isCorrect = allMatch;
        displayAns = 'Pasangan Jawaban';
      } else if (q.type === 'short_answer') {
        const userAnswerStr = String(userAns || '').trim().toLowerCase();
        const correctStr = String(q.correctAnswer || '').trim().toLowerCase();
        isCorrect = userAnswerStr === correctStr && correctStr !== '';
        displayAns = String(userAns || '-');
      } else {
        isCorrect = Number(userAns) === Number(q.correctIndex);
        displayAns = q.options && q.options[userAns] ? q.options[userAns] : '-';
      }

      if (isCorrect) correctCount++;
      return { question: q.question, selectedOption: displayAns, isCorrect };
    });

    const finalScore = (correctCount / questions.length) * 100;

    result.status = 'completed';
    result.score = finalScore;
    result.detailedAnswers = detailedAnswers;
    result.submittedAt = new Date();

    return this.examResultRepository.save(result);
  }

  async findByStudent(studentId: string) {
    return this.examResultRepository.find({
      where: { studentId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByExam(examId: string) {
    return this.examResultRepository.find({
      where: { examId },
      order: { submittedAt: 'DESC' },
    });
  }

  async findByTeacher(teacherId: string) {
    return this.examResultRepository.find({
      where: { teacherId },
      order: { createdAt: 'DESC' },
    });
  }

  async forceSubmit(id: string, teacherId: string) {
    const result = await this.examResultRepository.findOne({ where: { id } });
    if (!result) {
      throw new NotFoundException('Exam result not found');
    }
    if (result.teacherId !== teacherId) {
      throw new ForbiddenException('Access denied');
    }

    // Recalculate score
    const questions = result.questions || [];
    let correctCount = 0;
    const detailedAnswers = questions.map((q, idx) => {
      const userAns = result.answers[idx];
      let isCorrect = false;
      let displayAns = '-';

      if (q.type === 'multiple_choice') {
        const correctSet = new Set(q.correctIndices || []);
        const userSet = new Set(userAns || []);
        isCorrect =
          correctSet.size === userSet.size &&
          [...correctSet].every((x) => userSet.has(x));
        displayAns = (userAns || []).map((i) => q.options[i]).join(', ');
      } else if (q.type === 'matching') {
        const userPairs = userAns || {};
        let allMatch = true;
        if (!userPairs || Object.keys(userPairs).length !== q.pairs.length) {
          allMatch = false;
        } else {
          q.pairs.forEach((pair, pIdx) => {
            if (userPairs[pIdx] !== pair.right) allMatch = false;
          });
        }
        isCorrect = allMatch;
        displayAns = 'Pasangan Jawaban';
      } else if (q.type === 'short_answer') {
        const userAnswerStr = String(userAns || '').trim().toLowerCase();
        const correctStr = String(q.correctAnswer || '').trim().toLowerCase();
        isCorrect = userAnswerStr === correctStr && correctStr !== '';
        displayAns = String(userAns || '-');
      } else {
        isCorrect = Number(userAns) === Number(q.correctIndex);
        displayAns = q.options && q.options[userAns] ? q.options[userAns] : '-';
      }

      if (isCorrect) correctCount++;
      return { question: q.question, selectedOption: displayAns, isCorrect };
    });

    const finalScore = (correctCount / questions.length) * 100;

    result.status = 'completed';
    result.score = finalScore;
    result.detailedAnswers = detailedAnswers;
    result.submittedAt = new Date();

    return this.examResultRepository.save(result);
  }

  async exportToExcel(examId: string, teacherId: string) {
    const results = await this.findByExam(examId);
    const filteredResults = results.filter((r) => r.teacherId === teacherId);

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Sheet 1: Summary
    const summaryData = [
      ['Nama Siswa', 'Kelas', 'Nama Ujian', 'Waktu Selesai', 'Skor Murni', 'Jumlah Pelanggaran'],
    ];
    filteredResults.forEach((r) => {
      summaryData.push([
        r.studentName,
        r.className,
        r.examName,
        r.submittedAt ? new Date(r.submittedAt).toLocaleString('id-ID') : 'Belum Selesai',
        r.score !== undefined ? r.score.toFixed(2) : '0',
        String(r.violationCount || 0),
      ]);
    });
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Rekap Nilai');

    // Sheet 2: Item Analysis
    const aggregator = {};
    filteredResults.forEach((result) => {
      if (result.detailedAnswers) {
        result.detailedAnswers.forEach((item) => {
          if (!aggregator[item.question]) {
            aggregator[item.question] = { correct: 0, total: 0 };
          }
          aggregator[item.question].total += 1;
          if (item.isCorrect) aggregator[item.question].correct += 1;
        });
      }
    });

    const itemAnalysis = Object.entries(aggregator)
      .map(([q, stats]: [string, any]) => ({
        question: q,
        total: stats.total,
        correct: stats.correct,
        difficulty: (stats.correct / stats.total) * 100,
      }))
      .sort((a, b) => a.difficulty - b.difficulty);

    const analysisData = [
      ['Pertanyaan', 'Jumlah Muncul', 'Jumlah Benar', 'Tingkat Kemudahan (%)', 'Kategori'],
    ];
    itemAnalysis.forEach((item) => {
      const category = item.difficulty > 70 ? 'Mudah' : item.difficulty > 30 ? 'Sedang' : 'Sukar';
      const cleanQuestion = item.question.replace(/<[^>]+>/g, '');
      analysisData.push([
        cleanQuestion,
        item.total,
        item.correct,
        item.difficulty.toFixed(1),
        category,
      ]);
    });
    const analysisSheet = XLSX.utils.aoa_to_sheet(analysisData);
    XLSX.utils.book_append_sheet(workbook, analysisSheet, 'Analisis Butir');

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xls' });
  }

  async deleteByExam(examId: string, teacherId: string) {
    const results = await this.findByExam(examId);
    const filteredResults = results.filter((r) => r.teacherId === teacherId);
    await this.examResultRepository.remove(filteredResults);
    return { message: `${filteredResults.length} results deleted` };
  }
}
