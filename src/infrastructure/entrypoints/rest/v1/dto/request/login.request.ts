import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class LoginRequest {
  @ApiProperty({ example: 'admin@carrerataxi.co', description: 'Correo del usuario.' })
  @IsString()
  @MaxLength(150)
  email: string;

  @ApiProperty({ example: 'Clave2026', description: 'Contraseña del usuario.' })
  @IsString()
  @MaxLength(72)
  password: string;
}
