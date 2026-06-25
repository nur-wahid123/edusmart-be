import { UserTypeEnum } from "src/commons/enums/user-type.enum";

export interface JwtPayload {
  username: string;
  name: string;
  sub: number;
  email: string;
  user_type: UserTypeEnum;
  school_id: number;
}
