import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EUserRole } from 'src/common/constants';
import { ROLES_KEY } from '../constants/role-decorator';
import { UserEntityDTO } from '../dtos';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const rolesRequired =
      this.reflector.getAllAndMerge<EUserRole[]>(ROLES_KEY, [
        context.getClass(),
        context.getHandler(),
      ]) || [];

    if (!rolesRequired || rolesRequired?.length === 0) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user as UserEntityDTO;

    const userRoles = user.user_role.map((userRole) => {
      return userRole.role.role_name;
    });
    if (userRoles.length <= 0) return false;

    return rolesRequired.every((role) => userRoles.includes(role));
  }
}
