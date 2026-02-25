import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { UserEntityDTO } from '../dtos';

@Injectable()
export class ActiveGuard implements CanActivate {
  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as UserEntityDTO;
    return user.is_active;
  }
}
