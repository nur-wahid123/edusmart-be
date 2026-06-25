import { UserTypeEnum } from "../enums/user-type.enum";

export type Token = {
  access_token: string;
  user_type: UserTypeEnum;
};
