import { SetMetadata } from '@nestjs/common';
import { EUserRole } from 'src/common/constants';

export const ROLES_KEY = 'roles';
export const Roles = (...role: EUserRole[]) => SetMetadata(ROLES_KEY, role);
