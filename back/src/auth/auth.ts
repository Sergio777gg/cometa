import {
  Body, CanActivate, Controller, createParamDecorator, ExecutionContext, Get, HttpCode,
  Injectable, Post, Req, Res, UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { CookieOptions, Request, Response } from 'express';
import { z } from 'zod';
import { Database, SqlConnection } from '../database/database';
import { fieldError, validate } from '../validation';
import { hashPassword, verifyPassword } from './password';

export interface User {
  id: string;
  name: string;
  role: 'administrator' | 'leader' | 'member';
  tone: string;
}

type SessionRequest = Request & { user: User };
const cookieName = 'cometa_session';
const cookieOptions: CookieOptions = { httpOnly: true, sameSite: 'strict', path: '/api' };
const expiryMs = 8 * 60 * 60 * 1000;
const emailInput = z.string().trim().pipe(z.email('Escribe un correo válido.').max(254))
  .transform((email) => email.toLowerCase());
const loginInput = z.strictObject({
  email: emailInput,
  password: z.string().min(1, 'Escribe tu contraseña.').max(128),
});
const registerInput = z.strictObject({
  name: z.string().trim().min(2, 'Escribe un nombre de 2 a 80 caracteres.')
    .max(80, 'Escribe un nombre de 2 a 80 caracteres.'),
  email: emailInput,
  password: z.string().min(12, 'Usa una contraseña de 12 a 128 caracteres.')
    .max(128, 'Usa una contraseña de 12 a 128 caracteres.'),
});

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

function requestSessionHash(request: Request) {
  const token = request.headers.cookie?.match(/(?:^|;\s*)cometa_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  return token ? hashToken(token) : null;
}

export const CurrentUser = createParamDecorator((_, context: ExecutionContext) =>
  context.switchToHttp().getRequest<SessionRequest>().user,
);

@Injectable()
export class AuthService {
  constructor(private readonly db: Database) {}

  async findSession(tokenHash: string | null): Promise<User | null> {
    if (!tokenHash) return null;
    const { rows: [user] } = await this.db.query<User>(`
      SELECT u.id, u.name, u.role, u.tone FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()
    `, [tokenHash]);
    return user ?? null;
  }

  async login({ email, password }: z.infer<typeof loginInput>, previous: string | null) {
    const { rows: [account] } = await this.db.query<User & { password_hash: string }>(
      'SELECT id, name, role, tone, password_hash FROM users WHERE email = $1', [email],
    );
    const valid = await verifyPassword(password, account?.password_hash);
    if (!account || !valid) {
      throw new UnauthorizedException('El correo o la contraseña son incorrectos.');
    }
    const { password_hash, ...user } = account;
    const token = await this.db.transaction((client) => this.startSession(client, user.id, previous));
    return { user, token };
  }

  async register({ name, email, password }: z.infer<typeof registerInput>, previous: string | null) {
    const passwordHash = await hashPassword(password);
    return this.db.transaction(async (client) => {
      const { rows: [user] } = await client.query<User>(
        "INSERT INTO users (id, email, name, role, tone, password_hash) VALUES ($1, $2, $3, 'member', 'blue', $4) " +
        'ON CONFLICT (email) DO NOTHING RETURNING id, name, role, tone',
        [randomUUID(), email, name, passwordHash],
      );
      if (!user) fieldError(409, 'email', 'Ya existe una cuenta con ese correo.');
      const token = await this.startSession(client, user.id, previous);
      return { user, token };
    });
  }

  async endSession(tokenHash: string | null) {
    if (tokenHash) await this.db.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
  }

  private async startSession(client: SqlConnection, userId: string, previous: string | null) {
    const token = randomBytes(32).toString('hex');
    await client.query('DELETE FROM sessions WHERE expires_at <= now() OR token_hash = $1', [previous]);
    await client.query('INSERT INTO sessions VALUES ($1, $2, $3)', [hashToken(token), userId, new Date(Date.now() + expiryMs)]);
    return token;
  }
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<SessionRequest>();
    const user = await this.auth.findSession(requestSessionHash(request));
    if (!user) throw new UnauthorizedException('Inicia sesión para continuar.');
    request.user = user;
    return true;
  }
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('session')
  async session(@Req() request: Request) {
    return { user: await this.auth.findSession(requestSessionHash(request)) };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: unknown, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const { user, token } = await this.auth.login(validate(loginInput, body), requestSessionHash(request));
    this.setSessionCookie(response, token);
    return user;
  }

  @Post('register')
  async register(@Body() body: unknown, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const { user, token } = await this.auth.register(validate(registerInput, body), requestSessionHash(request));
    this.setSessionCookie(response, token);
    return user;
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.auth.endSession(requestSessionHash(request));
    response.clearCookie(cookieName, { ...cookieOptions, secure: process.env.COOKIE_SECURE === 'true' });
  }

  private setSessionCookie(response: Response, token: string) {
    response.cookie(cookieName, token, { ...cookieOptions, secure: process.env.COOKIE_SECURE === 'true', maxAge: expiryMs });
  }
}
