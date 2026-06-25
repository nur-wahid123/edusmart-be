import { Body, Controller, Param, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { Payload } from 'src/commons/decorators/payload.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { CreateSchoolAdminDto } from './dto/create-school-admin.dto';
import { UpdateSchoolAdminDto } from './dto/update-school-admin.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('school-admin/create')
  async createSchoolAdmin(
    @Body() createSchoolAdminDto: CreateSchoolAdminDto,
    @Payload() payload: JwtPayload,
  ) {
    return this.userService.createSchoolAdmin(createSchoolAdminDto, payload);
  }

  @Post('school-admin/list')
  async readSchoolAdmin(
    @Payload() payload: JwtPayload,
  ) {
    return this.userService.getSchoolAdminById(payload);
  }

  @Post('school-admin/detail/:id')
  async readDetailSchoolAdmin(
    @Param() id: string,
    @Payload() payload: JwtPayload,
  ) {
    return this.userService.getSchoolAdminByIdDetail(id, payload);
  }

  @Post('school-admin/update/:id')
  async updateSchoolAdmin(
    @Param() id: string,
    @Body() updateSchoolAdminDto: UpdateSchoolAdminDto,
    @Payload() payload: JwtPayload,
  ) {
    return this.userService.updateSchoolAdmin(updateSchoolAdminDto, payload);
  }
  
  @Post('school-admin/delete/:id')
  async deleteSchoolAdmin(
    @Param() id: string,
    @Payload() payload: JwtPayload,
  ) {
    return this.userService.deleteSchoolAdmin(id, payload);
  }
}
