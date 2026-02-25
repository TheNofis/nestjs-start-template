import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { BannedException } from "../exceptions/banned.exception";

@Injectable()
export class BannedGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) return true;

    if (user.isBanned) {
      throw new BannedException();
    }

    return true;
  }
}
