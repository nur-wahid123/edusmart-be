import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { TeacherService } from './teacher.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionGuard } from '../auth/permission.guard';
import { Payload } from 'src/commons/decorators/payload.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { SetRole } from 'src/commons/decorators/role.decorator';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { QueryDateRangeDto } from 'src/commons/dto/query-daterange.dto';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { QueryTeacherDto } from './dto/query-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';

@Controller('teacher')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TeacherController {
  constructor(private readonly teacherService: TeacherService) {}

  @Post('create')
  createVioation(
    @Payload() payload: JwtPayload,
    @Body() body: CreateTeacherDto,
  ) {
    return this.teacherService.createTeacher(
      +payload.sub,
      body,
      Number(payload.school_id),
    );
  }

  @Get('list')
  @SetRole(UserTypeEnum.SCHOOL_ADMIN)
  async findAll(
    @Payload() payload: JwtPayload,
    @Query() query: QueryTeacherDto,
    @Query() pageOptionsDto: PageOptionsDto,
    @Query() dateRange: QueryDateRangeDto,
  ) {
    try {
      return await this.teacherService.findAll(
        query,
        pageOptionsDto,
        dateRange,
        Number(payload.school_id),
      );
    } catch (error) {
      console.log(error);
      
      // You might want to use proper error handling/logging here
      throw error;
    }
  }

  @Get('detail/:id')
  findOne(@Param('id') id: string, @Payload() payload: JwtPayload) {
    return this.teacherService.findOne(+id, Number(payload.school_id));
  }

  @Patch('update/:id')
  update(@Param('id') id: string, @Payload() payload: JwtPayload, @Body() body: UpdateTeacherDto){
    return this.teacherService.updateTeacher(id, +payload.sub, body)
  }

  @Delete('delete/:id')
  @SetRole(UserTypeEnum.SCHOOL_ADMIN)
  remove(@Param('id') id: string, @Payload() payload: JwtPayload) {
    return this.teacherService.remove(
      +id,
      +payload.sub,
      Number(payload.school_id),
    );
  }
  
}
