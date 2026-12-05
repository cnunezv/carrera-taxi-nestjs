import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { USER_ROLES, UserRole } from '../../../../../domain/constants/user-role.constants';
import { IssuedToken, TokenPayload, TokenPort } from '../../../../../domain/ports/out';
import { SECURITY_CONFIG, SecurityConfig } from '../config/security.config';

/** Adaptador de salida: firma y verifica JWT con HS256. */
@Injectable()
export class JwtTokenAdapter implements TokenPort {
  constructor(
    private readonly jwt: JwtService,
    @Inject(SECURITY_CONFIG) private readonly config: SecurityConfig,
  ) {}

  async issue(payload: TokenPayload): Promise<IssuedToken> {
    const token = await this.jwt.signAsync(
      { sub: payload.sub, email: payload.email, role: payload.role },
      { secret: this.config.jwtSecret, expiresIn: this.config.jwtExpiresInSeconds, algorithm: 'HS256' },
    );
    return { token, expiresInSeconds: this.config.jwtExpiresInSeconds };
  }

  async verify(token: string): Promise<TokenPayload | null> {
    try {
      const decoded = await this.jwt.verifyAsync<{ sub?: string; email?: string; role?: string }>(token, {
        secret: this.config.jwtSecret,
        algorithms: ['HS256'],
      });
      if (!decoded.sub || !decoded.email || !USER_ROLES.includes(decoded.role as UserRole)) return null;
      return { sub: decoded.sub, email: decoded.email, role: decoded.role as UserRole };
    } catch {
      return null;
    }
  }
}
