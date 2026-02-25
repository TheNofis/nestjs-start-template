import {
  Controller,
  Post,
  Get,
  Req,
  UseGuards,
  Body,
  Res
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags
} from "@nestjs/swagger";
import { Request, Response } from "express";
import { Roles } from "./decorators/roles.decorator";
import { RolesGuard } from "./guards/roles.guard";
import { UserRole } from "@prisma/client";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { ConfigService } from "@nestjs/config";

import {
  RegisterResponseDto,
  LoginResponseDto,
  SuccessResponseDto,
  UserDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto
} from "./dto";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService
  ) {}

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
    return { success: true, user: user as any };
  }

  @Post("login")
  @ApiOperation({ summary: "Логин пользователя" })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    type: LoginResponseDto,
    description: "Успешный вход. Возвращается пользователь и access токен."
  })
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) res: Response
  ): Promise<LoginResponseDto> {
    const { user, tokens } = await this.authService.login(
      body.email,
      body.password
    );

    this.setRefreshTokenCookie(res, tokens.refreshToken);

    return { user: user as any, accessToken: tokens.accessToken, success: true };
  }

  @Post("logout")
  @ApiOperation({ summary: "Выход из системы" })
  @ApiOkResponse({ type: SuccessResponseDto })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<SuccessResponseDto> {
    const refreshToken = req.cookies?.refresh_token ?? null;
    await this.authService.logout(refreshToken);

    this.clearRefreshTokenCookie(res);

    return { success: true };
  }

  @Get("me")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @Roles(UserRole.DEFAULT, UserRole.ADMIN, UserRole.OWNER)
  @ApiOperation({ summary: "Текущий авторизованный пользователь" })
  @ApiOkResponse({ type: UserDto })
  me(@Req() req: Request) {
    return req.user || null;
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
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

  @Post("refresh")
  @ApiOperation({ summary: "Обновление access токена по refresh токену" })
  @ApiOkResponse({
    type: LoginResponseDto,
    description:
      "Возвращает нового пользователя и новый access токен. Refresh токен ротируется и устанавливается в httpOnly cookie."
  })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<LoginResponseDto> {
    const refreshToken = req.cookies?.refresh_token;

    const { user, tokens } = await this.authService.refreshTokens(
      refreshToken
    );

    this.setRefreshTokenCookie(res, tokens.refreshToken);

    return { user: user as any, accessToken: tokens.accessToken, success: true };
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

  private setRefreshTokenCookie(res: Response, refreshToken: string): void {
    const isProduction = this.configService.get<boolean>("app.isProduction");

    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "none",
      path: "/",
      domain: ".thenofis.ru"
    });
  }

  private clearRefreshTokenCookie(res: Response): void {
    res.clearCookie("refresh_token", {
      path: "/",
      domain: ".thenofis.ru"
    });
  }
}
