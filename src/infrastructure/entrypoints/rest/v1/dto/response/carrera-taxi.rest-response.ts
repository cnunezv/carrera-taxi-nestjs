import { ApiProperty } from '@nestjs/swagger';

export class CarreraTaxiRestResponse {
  @ApiProperty({ example: '3f2a9c1e-7b4d-4e8a-9c61-1d2e3f4a5b6c' }) id: string;
  @ApiProperty({ example: 'Pedro Pérez Julio' }) cliente: string;
  @ApiProperty({ example: 'XMB274' }) taxi: string;
  @ApiProperty({ example: 7.5 }) kilometros: number;
  @ApiProperty({ example: 'El Recreo' }) barrioInicio: string;
  @ApiProperty({ example: 'Getsemaní' }) barrioLlegada: string;
  @ApiProperty({ example: 2 }) cantidadPasajeros: number;
  @ApiProperty({ example: 'Juan Carlos Gómez' }) taxista: string;
  @ApiProperty({ example: 15000 }) precio: number;
  @ApiProperty({ example: 30 }) duracionMinutos: number;
  @ApiProperty({ example: 2000, description: 'Calculado por el dominio: precio / kilómetros.' }) precioPorKilometro: number;
  @ApiProperty({ example: 15, description: 'Calculado por el dominio: km/h.' }) velocidadPromedioKmH: number;
  @ApiProperty({ example: false, description: 'Si empezó y terminó en el mismo barrio.' }) mismoBarrio: boolean;
  @ApiProperty({ description: 'Id del usuario que registró la carrera.' }) registradaPor: string;
  @ApiProperty() creadaEn: string;
  @ApiProperty() actualizadaEn: string;
}
