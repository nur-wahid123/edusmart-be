import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentTeacher = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.teacherId || request.user;
  },
);
