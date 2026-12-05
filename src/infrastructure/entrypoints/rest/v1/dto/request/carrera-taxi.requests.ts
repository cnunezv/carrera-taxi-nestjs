import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, IsNumber, IsString } from 'class-validator';

/**
 * Forma de los datos de una carrera. Las reglas del ejercicio (placa ABC123, 1 a 4 pasajeros,
 * máximo 1000 km, velocidad máxima, etc.) se validan en el dominio.
 */
export class CreateCarreraTaxiRequest {
  @ApiProperty({ example: 'Pedro Pérez Julio' })
  @IsString()
  cliente: string;

  @ApiProperty({ example: 'xmb-274', description: 'Placa ABC123. Se normaliza a mayúsculas y sin guion.' })
  @IsString()
  taxi: string;

  @ApiProperty({ example: 7.5, description: 'Mayor que 0 y máximo 1000, con dos decimales.' })
  @IsNumber()
  kilometros: number;

  @ApiProperty({ example: 'El Recreo' })
  @IsString()
  barrioInicio: string;

  @ApiProperty({ example: 'Getsemaní' })
  @IsString()
  barrioLlegada: string;

  @ApiProperty({ example: 2, description: 'Entre 1 y 4.' })
  @IsInt()
  cantidadPasajeros: number;

  @ApiProperty({ example: 'Juan Carlos Gómez' })
  @IsString()
  taxista: string;

  @ApiProperty({ example: 15000, description: 'Precio en COP, mayor que 0.' })
  @IsNumber()
  precio: number;

  @ApiProperty({ example: 30, description: 'Minutos enteros, de 1 a 1440.' })
  @IsInt()
  duracionMinutos: number;
}

/** Actualización parcial: todos los campos son opcionales. */
export class UpdateCarreraTaxiRequest extends PartialType(CreateCarreraTaxiRequest) {}
