import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { USER_ROLES } from '../../../../../../domain/constants/user-role.constants';
import { USER_STATUSES } from '../../../../../../domain/constants/user-status.constants';

/**
 * Aquí solo se revisa la forma de los datos (tipos). Las reglas del caso
 * (longitudes, formato del correo, política de contraseña) están en los value objects del dominio.
 */
export class CreateUserRequest {
  @ApiProperty({ example: 'María Pérez Julio' })
  @IsString()
  nombre: string;

  @ApiProperty({ example: 'maria.perez@carrerataxi.co' })
  @IsString()
  email: string;

  @ApiProperty({ example: 'Maria2026', description: 'Mínimo 8 caracteres, con al menos una letra y un número.' })
  @IsString()
  password: string;

  @ApiProperty({ enum: USER_ROLES, example: 'MEMBER' })
  @IsString()
  @IsIn(USER_ROLES)
  rol: string;

  @ApiPropertyOptional({ enum: USER_STATUSES, example: 'ACTIVE', description: 'Por defecto ACTIVE.' })
  @IsOptional()
  @IsString()
  @IsIn(USER_STATUSES)
  estado?: string;
}

/** Todos los campos son opcionales: solo cambia lo que se envía. */
export class UpdateUserRequest {
  @ApiPropertyOptional({ example: 'María Fernanda Pérez' })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional({ example: 'maria.perez@carrerataxi.co' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: 'NuevaClave2026' })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiPropertyOptional({ enum: USER_ROLES, description: 'Solo un ADMIN puede cambiarlo.' })
  @IsOptional()
  @IsString()
  @IsIn(USER_ROLES)
  rol?: string;

  @ApiPropertyOptional({ enum: USER_STATUSES, description: 'Solo un ADMIN puede cambiarlo.' })
  @IsOptional()
  @IsString()
  @IsIn(USER_STATUSES)
  estado?: string;
}
