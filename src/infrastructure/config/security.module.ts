import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PasswordHasherPort, TokenPort } from '../../domain/ports/out';
import { BcryptPasswordHasherAdapter } from '../adapters/out/security/adapter/bcrypt-password-hasher.adapter';
import { JwtTokenAdapter } from '../adapters/out/security/adapter/jwt-token.adapter';
import { buildSecurityConfig, SECURITY_CONFIG } from '../adapters/out/security/config/security.config';

@Module({
  imports: [JwtModule.register({})],
  providers: [
    { provide: SECURITY_CONFIG, useFactory: () => buildSecurityConfig() },
    { provide: PasswordHasherPort, useClass: BcryptPasswordHasherAdapter },
    { provide: TokenPort, useClass: JwtTokenAdapter },
  ],
  exports: [PasswordHasherPort, TokenPort],
})
export class SecurityModule {}
