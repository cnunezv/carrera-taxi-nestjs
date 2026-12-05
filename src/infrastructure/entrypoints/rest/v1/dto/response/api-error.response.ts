import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Formato único de los errores de la API. */
export class ApiErrorResponse {
  @ApiProperty({ example: 400 }) statusCode: number;
  @ApiProperty({ example: 'Bad Request' }) error: string;
  @ApiProperty({ example: 'La cantidad de pasajeros debe estar entre 1 y 4: 5.' }) message: string;
  @ApiPropertyOptional({ example: 'cantidadPasajeros' }) field?: string;
  @ApiProperty({ example: '/api/v1/carreras-taxi' }) path: string;
  @ApiProperty() timestamp: string;
}
