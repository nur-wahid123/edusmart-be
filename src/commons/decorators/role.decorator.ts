import { SetMetadata } from '@nestjs/common';
import { UserTypeEnum } from '../enums/user-type.enum';

export const SetRole = (...roles: UserTypeEnum[]) =>
  SetMetadata('roles', roles.length > 1 ? roles : [roles[0]]);
