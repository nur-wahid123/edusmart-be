import { ForbiddenException, Injectable } from '@nestjs/common';
import { CreateSchoolDto } from './dto/create-school.dto';
import { UpdateSchoolDto } from './dto/update-school.dto';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { SchoolEntity } from 'src/entities/school.entity';
import { UserEntity } from 'src/entities/user.entity';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { QueryDateRangeDto } from 'src/commons/dto/query-daterange.dto';
import { SchoolFilterDto } from './dto/school-filter.dto';
import { AdminUpdateSchoolDto } from './dto/admin-update-school.dto';
import { instanceToPlain } from 'class-transformer';
import { UserService } from '../user/user.service';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';
import { toYYYYMM } from 'src/commons/utils/date.util';
import { SchoolRepository } from 'src/repositories/school.repository';

@Injectable()
export class SchoolService {
    constructor(
        private readonly schoolRepository: SchoolRepository,
        private readonly userService: UserService,
    ) { }
    private readonly versionKey = 'school:version';

    async create(createSchoolDto: CreateSchoolDto, payload: JwtPayload) {
        try {
            // Destructure the incoming DTO
            const {
                address,
                description,
                email,
                image,
                isActive,
                isDemo,
                phone,
                schoolName,
                startDate,
                userEmail,
                userName,
                userPassword,
                userUsername,
                questionPacksLimit,
                questionsLimit,
                studentsLimit,
                teachersLimit
            } = createSchoolDto;

            // Create and populate the SchoolEntity
            const school = new SchoolEntity();
            school.name = schoolName;
            school.isDemo = isDemo;
            school.isActive = isActive;
            school.address = address;
            school.phone = phone;
            school.description = description;
            school.email = email;
            school.image = image;
            school.startDate = toYYYYMM(startDate);
            school.teachersLimit = teachersLimit;
            school.questionsLimit = questionsLimit;
            school.questionPacksLimit = questionPacksLimit;
            school.studentsLimit = studentsLimit;
            school.createdBy = Number(payload.sub);

            const user = new UserEntity();
            user.username = userUsername;
            user.name = userName;
            user.email = userEmail;
            user.password = await this.userService.generatePassword(userPassword);
            user.userType = UserTypeEnum.SCHOOL_ADMIN; // or RoleEnum.ADMIN if you have an enum
            user.school = school;
            return this.schoolRepository.saveSchool(school, user);
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    async findAll(
        filter: SchoolFilterDto,
        pageOptionsDto: PageOptionsDto,
        dateRange: QueryDateRangeDto,
    ) {
        try {
            const data = await this.schoolRepository.findAll(
                filter,
                pageOptionsDto,
                dateRange,
            );
            const transformed = instanceToPlain(data);
            return transformed;
        } catch (e) {
            throw e;
        }
    }

    async findOne(id: number, school_id: number) {
        if (id !== school_id)
            throw new ForbiddenException('dilarang mengabil data ini');
        try {
            const data = this.schoolRepository.findOne({
                where: { id },
                relations: {},
                select: {
                    id: true,
                    name: true,
                    address: true,
                    image: true,
                    startDate: true,
                    teachersLimit: true,
                    questionsLimit: true,
                    questionPacksLimit: true,
                    studentsLimit: true,
                },
            });
            const transformed = instanceToPlain(data);
            return transformed;
        } catch (error) {
            throw error;
        }
    }

    async findOneSuper(id: number) {
        const data = await this.schoolRepository.findOne({
            where: { id },
            relations: {
                users: true,
                classes: true,
                students: true,
            },
            select: {
                id: true,
                name: true,
                address: true,
                phone: true,
                description: true,
                email: true,
                image: true,
                startDate: true,
                teachersLimit: true,
                questionsLimit: true,
                questionPacksLimit: true,
                studentsLimit: true,
                isDemo: true,
                isActive: true,
                users: { id: true, name: true, email: true, userType: true },
                classes: { id: true },
                students: { id: true },
            },
        });
        const transformed = instanceToPlain(data);
        return transformed;
    }

    async update(id: number, updateSchoolDto: UpdateSchoolDto, userId: number) {
        await this.schoolRepository.updateSchool(id, updateSchoolDto, userId);
        return this.schoolRepository.findOne({ where: { id } });
    }

    async updateAdmin(
        id: number,
        updateSchoolDto: AdminUpdateSchoolDto,
        userId: number,
    ) {
        await this.schoolRepository.updateSchoolAdmin(id, updateSchoolDto, userId);
        return this.schoolRepository.findOne({ where: { id } });
    }

    async remove(id: number, userId: number) {
        await this.schoolRepository.deleteSchool(id, userId);
        return { deleted: true };
    }
}
