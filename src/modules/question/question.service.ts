import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { CreateQuestionDto } from './dto/create-question.dto';
import { GenerateQuestionDto, QuestionTypeComplex } from './dto/generate-question.dto';
import { QuestionTypeEnum } from 'src/commons/enums/question.enum';
import { GenerateContentResponse, GoogleGenAI, Schema, Type } from '@google/genai';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';
import { z } from "zod"

@Injectable()
export class QuestionService {

  private genAI: GoogleGenAI;
  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      throw new InternalServerErrorException('GEMINI_API_KEY is missing from environment variables');
    }
    this.genAI = new GoogleGenAI({ apiKey });
  }

  getQuestionSchemaByType = (dto: GenerateQuestionDto): Schema => {
    if (dto.questionTypes.length > 0) {
      return {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            question_type: { type: Type.STRING, enum: [QuestionTypeEnum.MATCHING, QuestionTypeEnum.MULTIPLE, QuestionTypeEnum.MULTIPLE_COMPLEX, QuestionTypeEnum.ONEWORD, QuestionTypeEnum.ORDERING, QuestionTypeEnum.TRUE_FALSE] },
            explanation: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  config: {
                    type: Type.OBJECT,
                    properties: {
                      answer: { type: Type.STRING, description: "Jawaban untuk opsi ini; diisi sesuai skema QuestionTypeEnum (MULTIPLE, MULTIPLE_COMPLEX, MATCHING, ORDERING, TRUE_FALSE, ONEWORD)" }

                    },
                    required: ["answer"]
                  }
                },
                required: ["text", "config"]
              }
            }
          },
          required: ["text", "question_type", "explanation", "options"],
        }
      };

    } else {
      switch (dto.questionType) {
        case QuestionTypeEnum.MULTIPLE:
        case QuestionTypeEnum.MULTIPLE_COMPLEX:
          return {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                question_type: { type: Type.STRING, enum: [QuestionTypeEnum.MULTIPLE, QuestionTypeEnum.MULTIPLE_COMPLEX] },
                explanation: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  minItems: "4",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING },
                      config: {
                        type: Type.OBJECT,
                        properties: {
                          is_correct: { type: Type.BOOLEAN }
                        },
                        required: ["is_correct"],
                      }
                    },
                    required: ["text", "config"]
                  }
                }
              },
              required: ["text", "question_type", "explanation", "options"],
            }
          };
        case QuestionTypeEnum.MATCHING:
          return {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                question_type: { type: Type.STRING, enum: [QuestionTypeEnum.MATCHING] },
                explanation: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING },
                      config: {
                        type: Type.OBJECT,
                        properties: {
                          matched_with: { type: Type.STRING }
                        },
                        required: ["matched_with"]
                      }
                    },
                    required: ["text", "config"]
                  }
                }
              },
              required: ["text", "question_type", "explanation", "options"],
            }
          };
        case QuestionTypeEnum.ORDERING:
          return {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                question_type: { type: Type.STRING, enum: [QuestionTypeEnum.ORDERING] },
                explanation: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING },
                      config: {
                        type: Type.OBJECT,
                        properties: {
                          index: { type: Type.NUMBER }
                        },
                        required: ["index"]
                      }
                    },
                    required: ["text", "config"]
                  }
                }
              },
              required: ["text", "question_type", "explanation", "options"],
            }
          };
        case QuestionTypeEnum.TRUE_FALSE:
          return {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                question_type: { type: Type.STRING, enum: [QuestionTypeEnum.TRUE_FALSE] },
                explanation: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING },
                      config: {
                        type: Type.OBJECT,
                        properties: {
                          is_correct: { type: Type.BOOLEAN }
                        },
                        required: ["is_correct"]
                      }
                    },
                    required: ["text", "config"]
                  }
                }
              },
              required: ["text", "question_type", "explanation", "options"],
            }
          };
        case QuestionTypeEnum.ONEWORD:
          return {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                question_type: { type: Type.STRING, enum: [QuestionTypeEnum.ONEWORD] },
                explanation: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING }
                    },
                    required: ["text"]
                  }
                }
              },
              required: ["text", "question_type", "explanation", "options"],
            }
          };
        default:
          return {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                explanation: { type: Type.STRING },
                question_type: { type: Type.STRING }
              },
              required: ["text", "question_type", "explanation"],
            }
          };
      }
    }
  };

  getQuestionSchemaByTypeGroq = (dto: GenerateQuestionDto) => {
    if (dto.questionTypes.length > 0) {
      // Fix: Produce a tuple that exactly matches the count and type sequence order (flattened-array style)
      return z.object({
        items: z.array(
          z.union(
            dto.questionTypes.map(element => {
              for (let index = 0; index < element.count; index++) {
                return this.getQuestionSchemaByEachType(element.questionType)
              }
            }
            )
          )
        )
      });
    } else {
      const questionSchema = []
      for (let index = 0; index < dto.count; index++) {
        questionSchema.push(this.getQuestionSchemaByEachType(dto.questionType))
      }
      return z.object({
        items: z.array(
          z.union(
            questionSchema
          ))
      })
    }
  };

  getQuestionSchemaByEachType = (questionType: QuestionTypeEnum) => {
    switch (questionType) {
      case QuestionTypeEnum.MULTIPLE:
      case QuestionTypeEnum.MULTIPLE_COMPLEX:
        return z.object({
          text: z.string(),
          question_type: z.enum([
            QuestionTypeEnum.MULTIPLE,
            QuestionTypeEnum.MULTIPLE_COMPLEX,
          ]),
          explanation: z.string(),
          options: z.array(
            z.object({
              text: z.string(),
              config: z.object({
                is_correct: z.boolean(),
              }),
            }) // .min(4) if you want to enforce min 4 - see note below
          ),
        })
      case QuestionTypeEnum.MATCHING:
        return z.object({
          text: z.string(),
          question_type: z.enum([QuestionTypeEnum.MATCHING]),
          explanation: z.string(),
          options: z.array(
            z.object({
              text: z.string(),
              config: z.object({
                matched_with: z.string(),
              }),
            })
          ),
        })
      case QuestionTypeEnum.ORDERING:
        return z.object({
          text: z.string(),
          question_type: z.enum([QuestionTypeEnum.ORDERING]),
          explanation: z.string(),
          options: z.array(
            z.object({
              text: z.string(),
              config: z.object({
                index: z.number(),
              }),
            })
          ),
        })
      case QuestionTypeEnum.TRUE_FALSE:
        return z.object({
          text: z.string(),
          question_type: z.enum([QuestionTypeEnum.TRUE_FALSE]),
          explanation: z.string(),
          options: z.array(
            z.object({
              text: z.string(),
              config: z.object({
                is_correct: z.boolean(),
              }),
            })
          ),
        })
      case QuestionTypeEnum.ONEWORD:
        return z.object({
          text: z.string(),
          question_type: z.enum([QuestionTypeEnum.ONEWORD]),
          explanation: z.string(),
          options: z.array(
            z.object({
              text: z.string(),
            })
          ),
        })
      default:
        return z.object({
          text: z.string(),
          explanation: z.string(),
          question_type: z.string(),
        })
    }
  };

  async generateGroqQuestion(generateQuestionDto: GenerateQuestionDto, payload: JwtPayload) {
    // Flexible generator: handle both classic (single type/count) and complex (multi type/count) cases

    // Helper: Get the schema for each type

    // Helper: Get the prompt for each type
    const getPromptByType = (questionType: QuestionTypeEnum): string => {
      switch (questionType) {
        case QuestionTypeEnum.MULTIPLE:
          return 'Tipe soal: Pilihan Ganda Biasa. Tiap soal punya tepat 4 pilihan, hanya 1 benar.';
        case QuestionTypeEnum.MULTIPLE_COMPLEX:
          return 'Tipe soal: Pilihan Ganda Kompleks. Tiap soal punya minimal 5 pilihan, tiap soal dapat memiliki lebih dari 1 jawaban benar. Kembalikan semua jawaban benar dalam array.';
        case QuestionTypeEnum.MATCHING:
          return 'Tipe soal: Menjodohkan. Setiap soal mempunyai beberapa pasangan yang perlu dicocokkan. Berikan array pairs.';
        case QuestionTypeEnum.ORDERING:
          return 'Tipe soal: Mengurutkan. Responden harus mengurutkan beberapa item dalam urutan yang benar.';
        case QuestionTypeEnum.TRUE_FALSE:
          return 'Tipe soal: Benar Salah. Setiap soal berupa pernyataan, dijawab True atau False.';
        case QuestionTypeEnum.ONEWORD:
          return 'Tipe soal: Jawaban singkat satu kata. Jawaban tiap soal hanya satu kata.';
        default:
          return 'Soal pilihan ganda.';
      }
    };

    // Handle the flexible incoming DTO: either a single type or an array of "complex" config
    let toGenerate: { questionType: QuestionTypeEnum; count: number; }[] = [];

    // If generateQuestionDto.questionType is an array (complex case)
    if (generateQuestionDto.questionTypes.length > 0) {
      // Complex scenario (e.g. [{questionType: MULTIPLE, count: 20}, ...])
      toGenerate = (generateQuestionDto.questionTypes as QuestionTypeComplex[]).map(qtc => ({
        questionType: qtc.questionType,
        count: qtc.count,
      }));
    } else {
      // Simple scenario (single type/count)
      toGenerate = [{
        questionType: generateQuestionDto.questionType as QuestionTypeEnum,
        count: generateQuestionDto.count,
      }];
    }

    // We'll gather all the final questions here
    const finalQuestions: CreateQuestionDto[] = [];
    const allResponses: { type: QuestionTypeEnum; raw: string }[] = [];

    const { grade, subject, userInput } = generateQuestionDto;
    const model = this.genAI.models;

    const generateComplexPrompt = (questionTypes: QuestionTypeComplex[]) => {
      let prompt = "Berikan secara tepat ";

      questionTypes.forEach((element, idx) => {
        let typeName = "";
        switch (element.questionType) {
          case QuestionTypeEnum.MULTIPLE:
            typeName = 'Tipe soal: Pilihan Ganda Biasa. Tiap soal punya tepat 4 pilihan, hanya 1 benar.';
            break;
          case QuestionTypeEnum.MULTIPLE_COMPLEX:
            typeName = 'Tipe soal: Pilihan Ganda Kompleks. Tiap soal punya minimal 5 pilihan, tiap soal dapat memiliki lebih dari 1 jawaban benar. Kembalikan semua jawaban benar dalam array.';
            break;
          case QuestionTypeEnum.MATCHING:
            typeName = 'Tipe soal: Menjodohkan. Setiap soal mempunyai beberapa pasangan yang perlu dicocokkan. Berikan array pairs.';
            break;
          case QuestionTypeEnum.ORDERING:
            typeName = 'Tipe soal: Mengurutkan. Responden harus mengurutkan beberapa item dalam urutan yang benar.';
            break;
          case QuestionTypeEnum.TRUE_FALSE:
            typeName = 'Tipe soal: Benar Salah. Setiap soal berupa pernyataan, dijawab True atau False.';
            break;
          case QuestionTypeEnum.ONEWORD:
            typeName = 'Tipe soal: Jawaban singkat satu kata. Jawaban tiap soal hanya satu kata.';
            break;
          // Add more types here if new enums are added in question.enum.ts
          default:
            typeName = `soal tipe ${element.questionType}`;
        }
        prompt += `${element.count} ${typeName}`;
        if (idx < questionTypes.length - 1) {
          prompt += ", ";
        }
      });

      prompt += ".";
      return prompt;
    };

    // Generate each batch
    // for (const genConf of toGenerate) {
    //   const { questionType, count } = genConf;
    //   const schema = getQuestionSchemaByType(generateQuestionDto);
    //   const questionTypePrompt = Array.isArray(questionType) ? generateComplexPrompt(questionType) : getPromptByType(questionType)
    //   const prompt = `
    //     Anda adalah guru ahli. Buatlah ${count} soal berkualitas tinggi.
    //     Level: ${grade}
    //     Mata pelajaran: ${subject}
    //     ${questionTypePrompt}
    //     Instruksi tambahan: ${userInput}
    //     Setiap array item harus punya field 'question_type' berisi tipe soal sesuai permintaan.
    //     Tuliskan sesuai skema JSON yang diberikan.
    //   `;
    //   try {
    //     const result: GenerateContentResponse = await model.generateContent({
    //       contents: prompt,
    //       model: "gemini-2.5-flash",
    //       config: {
    //         responseJsonSchema: schema,
    //         responseMimeType: "application/json"
    //       }
    //     });
    //     const responseText = result.text;
    //     const questions = JSON.parse(responseText);
    //     if (Array.isArray(questions)) {
    //       questions.forEach(q => finalQuestions.push(q));
    //     }
    //     allResponses.push({ type: questionType, raw: responseText });
    //   } catch (error) {
    //     // Log, but don't throw immediately (so if one batch fails, still provide others)
    //     console.error(`Failed to generate questions for type ${questionType}:`, error);
    //     allResponses.push({ type: questionType, raw: "" });
    //   }
    // }

    const schema = this.getQuestionSchemaByTypeGroq(generateQuestionDto);
    const questionTypePrompt = generateQuestionDto.questionTypes.length > 0 ? generateComplexPrompt(generateQuestionDto.questionTypes) : getPromptByType(generateQuestionDto.questionType)
    const prompt = `
        Anda adalah guru ahli. Buatlah soal berkualitas tinggi.
        Level: ${grade}
        Mata pelajaran: ${subject}
        ${questionTypePrompt}
        Instruksi tambahan: ${userInput}
        Setiap array item harus punya field 'question_type' berisi tipe soal sesuai permintaan.
        Tuliskan sesuai skema JSON yang diberikan.
      `;
    try {
      const groq = new Groq()
      const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: prompt }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "create_question_schema",
            strict: false,
            schema: z.toJSONSchema(schema)
          }
        }
      })
      // const result: GenerateContentResponse = await model.generateContent({
      //   contents: prompt,
      //   model: "gemini-2.5-flash",
      //   config: {
      //     responseJsonSchema: schema,
      //     responseMimeType: "application/json"
      //   }
      // });
      // const responseText = result.text;
      const result = JSON.parse(response.choices[0].message.content || "{}");
      console.log(result);

      // const questions = JSON.parse(responseText);
      if (Array.isArray(result.items)) {
        result.items.forEach(q => finalQuestions.push(q));
      }
    } catch (error) {
      // Log, but don't throw immediately (so if one batch fails, still provide others)
      console.error(`Failed to generate questions for typeSS`, error);
    }
    // Combined response: all generated questions and optionally raw responses for trace/debug
    return { questions: finalQuestions, raw: allResponses };
  }

  async generateGeminiQuestion(generateQuestionDto: GenerateQuestionDto, payload: JwtPayload) {
    // Flexible generator: handle both classic (single type/count) and complex (multi type/count) cases

    // Helper: Get the schema for each type

    // Helper: Get the prompt for each type
    const getPromptByType = (questionType: QuestionTypeEnum): string => {
      switch (questionType) {
        case QuestionTypeEnum.MULTIPLE:
          return 'Tipe soal: Pilihan Ganda Biasa. Tiap soal punya tepat 4 pilihan, hanya 1 benar.';
        case QuestionTypeEnum.MULTIPLE_COMPLEX:
          return 'Tipe soal: Pilihan Ganda Kompleks. Tiap soal punya minimal 5 pilihan, tiap soal dapat memiliki lebih dari 1 jawaban benar. Kembalikan semua jawaban benar dalam array.';
        case QuestionTypeEnum.MATCHING:
          return 'Tipe soal: Menjodohkan. Setiap soal mempunyai beberapa pasangan yang perlu dicocokkan. Berikan array pairs.';
        case QuestionTypeEnum.ORDERING:
          return 'Tipe soal: Mengurutkan. Responden harus mengurutkan beberapa item dalam urutan yang benar.';
        case QuestionTypeEnum.TRUE_FALSE:
          return 'Tipe soal: Benar Salah. Setiap soal berupa pernyataan, dijawab True atau False.';
        case QuestionTypeEnum.ONEWORD:
          return 'Tipe soal: Jawaban singkat satu kata. Jawaban tiap soal hanya satu kata.';
        default:
          return 'Soal pilihan ganda.';
      }
    };

    // Handle the flexible incoming DTO: either a single type or an array of "complex" config
    let toGenerate: { questionType: QuestionTypeEnum; count: number; }[] = [];

    // If generateQuestionDto.questionType is an array (complex case)
    if (generateQuestionDto.questionTypes.length > 0) {
      // Complex scenario (e.g. [{questionType: MULTIPLE, count: 20}, ...])
      toGenerate = (generateQuestionDto.questionTypes as QuestionTypeComplex[]).map(qtc => ({
        questionType: qtc.questionType,
        count: qtc.count,
      }));
    } else {
      // Simple scenario (single type/count)
      toGenerate = [{
        questionType: generateQuestionDto.questionType as QuestionTypeEnum,
        count: generateQuestionDto.count,
      }];
    }

    // We'll gather all the final questions here
    const finalQuestions: CreateQuestionDto[] = [];
    const allResponses: { type: QuestionTypeEnum; raw: string }[] = [];

    const { grade, subject, userInput } = generateQuestionDto;
    const model = this.genAI.models;

    const generateComplexPrompt = (questionTypes: QuestionTypeComplex[]) => {
      let prompt = "Berikan secara tepat ";

      questionTypes.forEach((element, idx) => {
        let typeName = "";
        switch (element.questionType) {
          case QuestionTypeEnum.MULTIPLE:
            typeName = 'Tipe soal: Pilihan Ganda Biasa. Tiap soal punya tepat 4 pilihan, hanya 1 benar.';
            break;
          case QuestionTypeEnum.MULTIPLE_COMPLEX:
            typeName = 'Tipe soal: Pilihan Ganda Kompleks. Tiap soal punya minimal 5 pilihan, tiap soal dapat memiliki lebih dari 1 jawaban benar. Kembalikan semua jawaban benar dalam array.';
            break;
          case QuestionTypeEnum.MATCHING:
            typeName = 'Tipe soal: Menjodohkan. Setiap soal mempunyai beberapa pasangan yang perlu dicocokkan. Berikan array pairs.';
            break;
          case QuestionTypeEnum.ORDERING:
            typeName = 'Tipe soal: Mengurutkan. Responden harus mengurutkan beberapa item dalam urutan yang benar.';
            break;
          case QuestionTypeEnum.TRUE_FALSE:
            typeName = 'Tipe soal: Benar Salah. Setiap soal berupa pernyataan, dijawab True atau False.';
            break;
          case QuestionTypeEnum.ONEWORD:
            typeName = 'Tipe soal: Jawaban singkat satu kata. Jawaban tiap soal hanya satu kata.';
            break;
          // Add more types here if new enums are added in question.enum.ts
          default:
            typeName = `soal tipe ${element.questionType}`;
        }
        prompt += `${element.count} ${typeName}`;
        if (idx < questionTypes.length - 1) {
          prompt += ", ";
        }
      });

      prompt += ".";
      return prompt;
    };

    // Generate each batch
    // for (const genConf of toGenerate) {
    //   const { questionType, count } = genConf;
    //   const schema = getQuestionSchemaByType(generateQuestionDto);
    //   const questionTypePrompt = Array.isArray(questionType) ? generateComplexPrompt(questionType) : getPromptByType(questionType)
    //   const prompt = `
    //     Anda adalah guru ahli. Buatlah ${count} soal berkualitas tinggi.
    //     Level: ${grade}
    //     Mata pelajaran: ${subject}
    //     ${questionTypePrompt}
    //     Instruksi tambahan: ${userInput}
    //     Setiap array item harus punya field 'question_type' berisi tipe soal sesuai permintaan.
    //     Tuliskan sesuai skema JSON yang diberikan.
    //   `;
    //   try {
    //     const result: GenerateContentResponse = await model.generateContent({
    //       contents: prompt,
    //       model: "gemini-2.5-flash",
    //       config: {
    //         responseJsonSchema: schema,
    //         responseMimeType: "application/json"
    //       }
    //     });
    //     const responseText = result.text;
    //     const questions = JSON.parse(responseText);
    //     if (Array.isArray(questions)) {
    //       questions.forEach(q => finalQuestions.push(q));
    //     }
    //     allResponses.push({ type: questionType, raw: responseText });
    //   } catch (error) {
    //     // Log, but don't throw immediately (so if one batch fails, still provide others)
    //     console.error(`Failed to generate questions for type ${questionType}:`, error);
    //     allResponses.push({ type: questionType, raw: "" });
    //   }
    // }

    const schema = this.getQuestionSchemaByType(generateQuestionDto);
    const questionTypePrompt = generateQuestionDto.questionTypes.length > 0 ? generateComplexPrompt(generateQuestionDto.questionTypes) : getPromptByType(generateQuestionDto.questionType)
    const prompt = `
        Anda adalah guru ahli. Buatlah soal berkualitas tinggi.
        Level: ${grade}
        Mata pelajaran: ${subject}
        ${questionTypePrompt}
        Instruksi tambahan: ${userInput}
        Setiap array item harus punya field 'question_type' berisi tipe soal sesuai permintaan.
        Tuliskan sesuai skema JSON yang diberikan.
      `;
    try {
      const result: GenerateContentResponse = await model.generateContent({
        contents: prompt,
        model: "gemini-2.5-flash",
        config: {
          responseJsonSchema: schema,
          responseMimeType: "application/json"
        }
      });
      const responseText = result.text;
      const questions = JSON.parse(responseText);
      if (Array.isArray(questions)) {
        questions.forEach(q => finalQuestions.push(q));
      }
    } catch (error) {
      // Log, but don't throw immediately (so if one batch fails, still provide others)
      console.error(`Failed to generate questions for typeSS`, error);
    }
    // Combined response: all generated questions and optionally raw responses for trace/debug
    return { questions: finalQuestions, raw: allResponses };
  }

  createQuestion(createQuestionDto: CreateQuestionDto, payload: JwtPayload) {
    throw new Error('Method not implemented.');
  }
}
