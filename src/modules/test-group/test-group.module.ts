import { Module } from '@nestjs/common';
import { TestGroupService } from './test-group.service';
import { TestGroupController } from './test-group.controller';

@Module({
  controllers: [TestGroupController],
  providers: [TestGroupService],
})
export class TestGroupModule {}
