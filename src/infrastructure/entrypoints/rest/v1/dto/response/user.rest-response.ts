import { ApiProperty } from '@nestjs/swagger';

/** Usuario que devuelve la API. Nunca incluye la contraseña ni su hash. */
export class UserRestResponse {
  @ApiProperty({ example: '0b6f1a1e-6d1f-4c5e-9a54-0c6e2b8f9a11' }) id: string;
  @ApiProperty({ example: 'María Pérez Julio' }) nombre: string;
  @ApiProperty({ example: 'maria.perez@carrerataxi.co' }) email: string;
  @ApiProperty({ example: 'MEMBER' }) rol: string;
  @ApiProperty({ example: 'ACTIVE' }) estado: string;
  @ApiProperty() creadoEn: string;
  @ApiProperty() actualizadoEn: string;
}

export class LoginRestResponse {
  @ApiProperty({ description: 'JWT para el encabezado Authorization: Bearer <token>.' }) accessToken: string;
  @ApiProperty({ example: 'Bearer' }) tokenType: string;
  @ApiProperty({ example: 3600, description: 'Segundos de validez del token.' }) expiresIn: number;
  @ApiProperty({ type: UserRestResponse }) usuario: UserRestResponse;
}
