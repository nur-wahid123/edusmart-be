import { Test, TestingModule } from '@nestjs/testing';
import { TestGroupController } from './test-group.controller';
import { TestGroupService } from './test-group.service';

describe('TestGroupController', () => {
  let controller: TestGroupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TestGroupController],
      providers: [TestGroupService],
    }).compile();

    controller = module.get<TestGroupController>(TestGroupController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
