import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { UserRole } from "@prisma/client";
import { ROLES_KEY } from "../decorators/roles.decorator";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const user: any = request.user;

    if (!user) {
      throw new ForbiddenException("User is not authenticated");
    }

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException("User does not have required role");
    }

    return true;
  }
}

