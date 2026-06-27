import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TestGroupService } from './test-group.service';
import { Payload } from 'src/commons/decorators/payload.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';
import { PermissionGuard } from '../auth/permission.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SetRole } from 'src/commons/decorators/role.decorator';
import { UserTypeEnum } from 'src/commons/enums/user-type.enum';
import { QueryDateRangeDto } from 'src/commons/dto/query-daterange.dto';
import { PageOptionsDto } from 'src/commons/dto/page-option.dto';
import { CreateTestGroupDto } from './dto/create-test-group.dto';
import { QueryTestGroupDto } from './dto/query-test-group.dto';
import { UpdateTestGroupDto } from './dto/update-test-group.dto';

@Controller('test-group')
@UseGuards(PermissionGuard, JwtAuthGuard)
@SetRole(UserTypeEnum.TEACHER)
export class TestGroupController {
  constructor(private readonly testGroupService: TestGroupService) {}

  @Post('create')
  createTestGroups(
    @Payload() payload: JwtPayload,
    @Body() createTestGroupDto: CreateTestGroupDto,
  ) {
    return this.testGroupService.createTestGroups(
      payload.sub,
      payload.school_id,
      createTestGroupDto,
    );
  }

  @Get('list')
  findAll(
    @Query() query: QueryTestGroupDto,
    @Query() pageOptionsDto: PageOptionsDto,
    @Query() dateRange: QueryDateRangeDto,
  ) {
    return this.testGroupService.findAll(
      query,
      pageOptionsDto,
      dateRange,
    );
  }

  @Get('detail/:id')
  findOne(@Param('id') id: string, @Payload() payload: JwtPayload){
    return this.testGroupService.findOne(id, payload.sub)
  }

  @Patch('update/:id')
  update(
    @Param('id') id: string,
    @Payload() payload: JwtPayload,
    @Body() updateTestGroupDto: UpdateTestGroupDto,
  ) {
    return this.testGroupService.update(id, payload.sub, updateTestGroupDto)
  }

  @Delete('remove/:id')
  remove(@Param('id') id: string, @Payload() payload: JwtPayload){
    return this.testGroupService.remove(id, payload.sub);
  }

}
