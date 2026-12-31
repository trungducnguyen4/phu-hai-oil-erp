import { BadRequestException, Body, Controller, Get, Post, Req, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Public } from "./public.decorator";
import {
  AuthenticatedRequestUser,
  hashLocalPassword,
  signLocalJwt,
  verifyLocalPassword
} from "./supabase-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Post("login")
  async login(@Body() body: { username?: string; email?: string; password?: string }) {
    const identifier = (body.username || body.email || "").trim().toLowerCase();
    const password = body.password || "";
    if (!identifier || !password) {
      throw new UnauthorizedException("Tên đăng nhập hoặc mật khẩu không chính xác.");
    }

    const shortUsername = identifier.includes("@") ? identifier.split("@")[0] : identifier;
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ username: shortUsername }, { email: identifier }, { username: identifier }]
      },
      include: { roles: { include: { role: true } } }
    });

    if (!user || !verifyLocalPassword(password, user.passwordHash)) {
      throw new UnauthorizedException("Tên đăng nhập hoặc mật khẩu không chính xác.");
    }

    const roleCode = user.roles?.[0]?.role?.code || "admin";
    const payload: AuthenticatedRequestUser = {
      id: user.id,
      email: user.email || `${user.username}@daudua.local`,
      username: user.username,
      fullName: user.fullName || user.username,
      role: roleCode,
      organizationId: user.organizationId
    };

    const accessToken = signLocalJwt(payload);
    return {
      accessToken,
      user: payload
    };
  }

  @Post("change-password")
  async changePassword(
    @Req() req: { user?: AuthenticatedRequestUser },
    @Body() body: { newPassword?: string }
  ) {
    if (!req.user) {
      throw new UnauthorizedException("Chưa đăng nhập.");
    }
    const newPassword = (body.newPassword || "").trim();
    if (newPassword.length < 8) {
      throw new BadRequestException("Mật khẩu mới cần dài tối thiểu 8 ký tự.");
    }
    await this.prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash: hashLocalPassword(newPassword) }
    });
    return { ok: true };
  }

  @Get("me")
  me(@Req() req: { user?: AuthenticatedRequestUser }) {
    return {
      authenticated: Boolean(req.user),
      user: req.user ?? null
    };
  }

  @Get("users")
  async listUsers(@Req() req: { user?: AuthenticatedRequestUser }) {
    if (!req.user || req.user.role !== "admin") {
      throw new UnauthorizedException("Chỉ Quản trị viên (Admin) mới có quyền xem bảng phân quyền.");
    }
    const users = await this.prisma.user.findMany({
      include: { roles: { include: { role: true } } },
      orderBy: { username: "asc" }
    });
    return {
      users: users.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email || `${u.username}@daudua.local`,
        fullName: u.fullName || u.username,
        role: u.roles?.[0]?.role?.code || "admin",
        status: (u.status || "ACTIVE").toUpperCase()
      }))
    };
  }
}
