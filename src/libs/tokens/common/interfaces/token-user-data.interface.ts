import { EUserRoleName } from 'src/libs/guards/common/enum';

export interface ITokenUserPayload {
  sub: string;
  sessionId: string;
  roleName: EUserRoleName;
}
