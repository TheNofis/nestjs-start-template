import { Controller, Post, Get, Req, UseGuards, Body } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags
} from "@nestjs/swagger";
import { Request } from "express";
import { Roles } from "./decorators/roles.decorator";
import { RolesGuard } from "./guards/roles.guard";
import { UserRole } from "@prisma/client";
import { AuthService } from "./auth.service";
import { AuthenticatedGuard } from "./guards/authenticated.guard";

import {
  RegisterResponseDto,
  SuccessResponseDto,
  UserDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto
} from "./dto";
import { LocalAuthGuard } from "./guards/auth.guard";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: "Регистрация пользователя" })
  @ApiOkResponse({ type: RegisterResponseDto })
  @ApiBadRequestResponse({
    description: "User with this email already exists"
  })
  @Post("register")
  async register(
    @Body()
    body: RegisterDto
  ): Promise<RegisterResponseDto> {
    const user = await this.authService.register(body);
    return { success: true, user };
  }

  @Post("login")
  @ApiOperation({ summary: "Логин пользователя" })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    type: SuccessResponseDto,
    description: "Успешный вход. Сессионная cookie установлена."
  })
  @UseGuards(LocalAuthGuard)
  login(@Req() req: Request): SuccessResponseDto & { user: Request["user"] } {
    return { user: req.user, success: true };
  }

  @UseGuards(AuthenticatedGuard)
  @Post("logout")
  @ApiCookieAuth()
  @ApiOperation({ summary: "Выход из системы" })
  @ApiOkResponse({ type: SuccessResponseDto })
  logout(@Req() req: Request): Promise<SuccessResponseDto> {
    return new Promise((resolve, reject) => {
      req.logout(err => {
        if (err) {
          return reject(err);
        }
        req.session.destroy(destroyErr => {
          if (destroyErr) {
            return reject(destroyErr);
          }
          resolve({ success: true });
        });
      });
    });
  }

  @Get("me")
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(UserRole.DEFAULT, UserRole.ADMIN, UserRole.OWNER)
  @ApiCookieAuth()
  @ApiOperation({ summary: "Текущий авторизованный пользователь" })
  @ApiOkResponse({ type: UserDto })
  me(@Req() req: Request) {
    return req.user || null;
  }

  @UseGuards(AuthenticatedGuard)
  @Post("change-password")
  async changePassword(
    @Req() req: Request,
    @Body()
    body: ChangePasswordDto
  ): Promise<SuccessResponseDto> {
    const user: any = req.user;
    await this.authService.changePassword(
      user.id,
      body.currentPassword,
      body.newPassword
    );
    return { success: true };
  }

  @Post("forgot-password")
  async forgotPassword(
    @Body()
    body: ForgotPasswordDto
  ): Promise<SuccessResponseDto> {
    await this.authService.requestPasswordReset(body.email);
    return { success: true };
  }

  @Post("reset-password")
  async resetPassword(
    @Body()
    body: ResetPasswordDto
  ): Promise<SuccessResponseDto> {
    await this.authService.resetPassword(body.token, body.newPassword);
    return { success: true };
  }
}
