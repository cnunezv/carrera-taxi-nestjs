import { UserRole } from '../../../constants/user-role.constants';

export interface TokenPayload {
  /** Id del usuario. */
  sub: string;
  email: string;
  role: UserRole;
}

export interface IssuedToken {
  token: string;
  expiresInSeconds: number;
}

/** Puerto de salida: emitir y verificar los tokens de acceso (JWT). */
export abstract class TokenPort {
  abstract issue(payload: TokenPayload): Promise<IssuedToken>;
  /** Devuelve el contenido del token o null si es inválido o expiró. */
  abstract verify(token: string): Promise<TokenPayload | null>;
}
