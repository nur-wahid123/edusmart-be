import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { SchoolService } from './school.service';
import { SetRole } from 'src/commons/decorators/role.decorator';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';
import { CreateSchoolDto } from './dto/create-school.dto';
import { Payload } from 'src/commons/decorators/payload.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { SchoolFilterDto } from './dto/school-filter.dto';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { QueryDateRangeDto } from 'src/commons/dto/query-daterange.dto';
import { UpdateSchoolDto } from './dto/update-school.dto';
import { AdminUpdateSchoolDto } from './dto/admin-update-school.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionGuard } from '../auth/permission.guard';

@Controller('school')
@UseGuards(JwtAuthGuard,PermissionGuard)
export class SchoolController {
  constructor(private readonly schoolService: SchoolService) { }

  @Post('create')
  @SetRole(UserTypeEnum.SUPERADMIN)
  create(
    @Body() createSchoolDto: CreateSchoolDto,
    @Payload() payload: JwtPayload,
  ) {
    return this.schoolService.create(createSchoolDto, payload);
  }

  @Get('list')
  @SetRole(UserTypeEnum.SUPERADMIN)
  findAll(
    @Query() filter: SchoolFilterDto,
    @Query() pageOptionsDto: PageOptionsDto,
    dateRange: QueryDateRangeDto,
  ) {
    return this.schoolService.findAll(filter, pageOptionsDto, dateRange);
  }

  @Get('detail-admin/:id')
  @SetRole(UserTypeEnum.SCHOOL_ADMIN)
  findOne(@Param('id') id: string, @Payload() payload: JwtPayload) {
    return this.schoolService.findOne(+id, Number(payload.school_id));
  }

  @Get('detail/:id')
  findOneSuper(@Param('id') id: string) {
    return this.schoolService.findOneSuper(+id);
  }

  @Patch('update/:id')
  @SetRole(UserTypeEnum.SUPERADMIN)
  update(
    @Param('id') id: string,
    @Payload() payload: JwtPayload,
    @Body() updateSchoolDto: UpdateSchoolDto,
  ) {
    return this.schoolService.update(+id, updateSchoolDto, Number(payload.sub));
  }

  @Patch('admin/update/:id')
  @SetRole(UserTypeEnum.SUPERADMIN, UserTypeEnum.SCHOOL_ADMIN)
  updateAdmin(
    @Param('id') id: string,
    @Payload() payload: JwtPayload,
    @Body() updateSchoolDto: AdminUpdateSchoolDto,
  ) {
    return this.schoolService.updateAdmin(
      +id,
      updateSchoolDto,
      Number(payload.sub),
    );
  }

  @Delete('remove/:id')
  @SetRole(UserTypeEnum.SUPERADMIN)
  remove(@Param('id') id: string, @Payload() payload: JwtPayload) {
    return this.schoolService.remove(+id, Number(payload.sub));
  }
}
