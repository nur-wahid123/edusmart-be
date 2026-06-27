import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { ClassEntity } from 'src/entities/class.entity';
import { FilterDto } from 'src/commons/dto/filter.dto';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { PageMetaDto } from 'src/commons/dto/page-meta.dto';
import { PageDto } from 'src/commons/dto/page.dto';
import { SchoolEntity } from 'src/entities/school.entity';
import { instanceToPlain } from 'class-transformer';
import { ClassRepository } from 'src/repositories/classes.repository';

@Injectable()
export class ClassesService {

  async findAll(
    school_id: number,
    query: FilterDto,
    pageOptionsDto: PageOptionsDto,
  ) {
      try {
        const [data, itemCount] = await this.classRepository.findAll(
          school_id,
          query,
          pageOptionsDto,
        );
        const meta = new PageMetaDto({ pageOptionsDto, itemCount });
        const pagedto = new PageDto(data, meta);
        return pagedto;
      } catch (error) {
        console.log(error);
        throw new InternalServerErrorException('internal server error');
    }
  }

  async create(
    userId: number,
    schoolId: number,
    createClassDto: CreateClassDto,
  ) {
    const { name } = createClassDto;
    const classes = await this.classRepository.findOne({
      where: { name, school: { id: schoolId } },
    });
    if (classes) {
      throw new BadRequestException(['the class already exists']);
    }
    const newClass = new ClassEntity();
    const school = new SchoolEntity();
    school.id = schoolId;
    newClass.school = school;
    newClass.name = name;
    newClass.createdBy = userId;
    await this.classRepository.saveClassCreate(newClass, schoolId);
    return 'This action adds a new class';
  }

  constructor(
    private readonly classRepository: ClassRepository,
  ) {}

  async findOne(id: number, school_id: number) {
      try {
        const data = await this.classRepository.findOne({
          where: { id, school: { id: school_id } },
          relations: { students: true },
          select: {
            id: true,
            name: true,
            students: {
              id: true,
            },
          },
        });
        if (!data) {
          throw new NotFoundException('class not found');
        }
        const transformed = instanceToPlain(data);
        return transformed;
      } catch (error) {
        throw error;
    }
  }

  async update(
    id: number,
    updateClassDto: UpdateClassDto,
    userId: number,
    school_id: number,
  ) {
    const { name } = updateClassDto;
    const data = await this.findOne(id, school_id);
    const newDt = new ClassEntity();
    newDt.id = id;
    newDt.name = name;
    newDt.updatedBy = userId;
    return this.classRepository.saveClass(newDt, 'update');
  }

  async remove(id: number, userId: number, school_id: number) {
    const data = await this.findOne(id, school_id);
    if (!data) {
      throw new NotFoundException('class not found');
    }
    if (data.students.length > 0) {
      throw new BadRequestException('this class has students');
    }
    const newDt = new ClassEntity();
    newDt.id = id;
    newDt.deletedAt = new Date();
    newDt.deletedBy = userId;
    return this.classRepository.saveClass(newDt, 'delete');
  }
}
