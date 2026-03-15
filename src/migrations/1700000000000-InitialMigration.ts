import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class InitialMigration1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create teachers table
    await queryRunner.createTable(
      new Table({
        name: 'teachers',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '10',
            isPrimary: true,
          },
          {
            name: 'pin',
            type: 'varchar',
            length: '255',
            default: "'123456'",
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create students table
    const studentsTable = new Table({
      name: 'students',
      columns: [
        {
          name: 'id',
          type: 'uuid',
          isPrimary: true,
          generationStrategy: 'uuid',
          default: 'uuid_generate_v4()',
        },
        {
          name: 'name',
          type: 'varchar',
          length: '255',
        },
        {
          name: 'class',
          type: 'varchar',
          length: '50',
        },
        {
          name: 'teacherId',
          type: 'varchar',
          length: '10',
        },
      ],
    });

    await queryRunner.createTable(studentsTable, true);

    // Add foreign key for students
    await queryRunner.createForeignKey(
      'students',
      new TableForeignKey({
        columnNames: ['teacherId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'teachers',
        onDelete: 'CASCADE',
      }),
    );

    // Create index for students
    await queryRunner.createIndex('students', new TableIndex({ columnNames: ['teacherId'] }));

    // Create question_packs table
    const questionPacksTable = new Table({
      name: 'question_packs',
      columns: [
        {
          name: 'id',
          type: 'uuid',
          isPrimary: true,
          generationStrategy: 'uuid',
          default: 'uuid_generate_v4()',
        },
        {
          name: 'name',
          type: 'varchar',
          length: '255',
        },
        {
          name: 'questions',
          type: 'jsonb',
        },
        {
          name: 'level',
          type: 'varchar',
          length: '50',
        },
        {
          name: 'teacherId',
          type: 'varchar',
          length: '10',
        },
        {
          name: 'createdAt',
          type: 'timestamp',
          default: 'CURRENT_TIMESTAMP',
        },
      ],
    });

    await queryRunner.createTable(questionPacksTable, true);

    await queryRunner.createForeignKey(
      'question_packs',
      new TableForeignKey({
        columnNames: ['teacherId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'teachers',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex('question_packs', new TableIndex({ columnNames: ['teacherId'] }));

    // Create exams table
    const examsTable = new Table({
      name: 'exams',
      columns: [
        {
          name: 'id',
          type: 'uuid',
          isPrimary: true,
          generationStrategy: 'uuid',
          default: 'uuid_generate_v4()',
        },
        {
          name: 'name',
          type: 'varchar',
          length: '255',
        },
        {
          name: 'structure',
          type: 'jsonb',
        },
        {
          name: 'questionCount',
          type: 'int',
        },
        {
          name: 'targetClasses',
          type: 'text',
          isArray: true,
        },
        {
          name: 'duration',
          type: 'int',
        },
        {
          name: 'useQuestionTimer',
          type: 'boolean',
          default: false,
        },
        {
          name: 'status',
          type: 'varchar',
          length: '20',
          default: "'waiting'",
        },
        {
          name: 'teacherId',
          type: 'varchar',
          length: '10',
        },
        {
          name: 'createdAt',
          type: 'timestamp',
          default: 'CURRENT_TIMESTAMP',
        },
      ],
    });

    await queryRunner.createTable(examsTable, true);

    await queryRunner.createForeignKey(
      'exams',
      new TableForeignKey({
        columnNames: ['teacherId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'teachers',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex('exams', new TableIndex({ columnNames: ['teacherId'] }));
    await queryRunner.createIndex('exams', new TableIndex({ columnNames: ['status'] }));

    // Create exam_results table
    const examResultsTable = new Table({
      name: 'exam_results',
      columns: [
        {
          name: 'id',
          type: 'uuid',
          isPrimary: true,
          generationStrategy: 'uuid',
          default: 'uuid_generate_v4()',
        },
        {
          name: 'studentName',
          type: 'varchar',
          length: '255',
        },
        {
          name: 'studentId',
          type: 'uuid',
        },
        {
          name: 'className',
          type: 'varchar',
          length: '50',
        },
        {
          name: 'examId',
          type: 'uuid',
        },
        {
          name: 'examName',
          type: 'varchar',
          length: '255',
        },
        {
          name: 'teacherId',
          type: 'varchar',
          length: '10',
        },
        {
          name: 'status',
          type: 'varchar',
          length: '20',
          default: "'in_progress'",
        },
        {
          name: 'answers',
          type: 'jsonb',
          isNullable: true,
        },
        {
          name: 'questions',
          type: 'jsonb',
          isNullable: true,
        },
        {
          name: 'detailedAnswers',
          type: 'jsonb',
          isNullable: true,
        },
        {
          name: 'score',
          type: 'float',
          isNullable: true,
        },
        {
          name: 'violationCount',
          type: 'int',
          default: 0,
        },
        {
          name: 'createdAt',
          type: 'timestamp',
          default: 'CURRENT_TIMESTAMP',
        },
        {
          name: 'submittedAt',
          type: 'timestamp',
          isNullable: true,
        },
      ],
    });

    await queryRunner.createTable(examResultsTable, true);

    await queryRunner.createForeignKey(
      'exam_results',
      new TableForeignKey({
        columnNames: ['teacherId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'teachers',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'exam_results',
      new TableForeignKey({
        columnNames: ['examId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'exams',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex('exam_results', new TableIndex({ columnNames: ['studentId'] }));
    await queryRunner.createIndex('exam_results', new TableIndex({ columnNames: ['examId'] }));
    await queryRunner.createIndex('exam_results', new TableIndex({ columnNames: ['teacherId'] }));
    await queryRunner.createIndex('exam_results', new TableIndex({ columnNames: ['status'] }));
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('exam_results', true);
    await queryRunner.dropTable('exams', true);
    await queryRunner.dropTable('question_packs', true);
    await queryRunner.dropTable('students', true);
    await queryRunner.dropTable('teachers', true);
  }
}
