import { Controller, Get, Redirect, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../security/security.decorators';

@ApiTags('Salud')
@Controller({ version: VERSION_NEUTRAL })
export class HealthController {
  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Estado del servicio', description: 'Ruta pública para comprobar que la API responde.' })
  @ApiOkResponse({ schema: { example: { status: 'UP', timestamp: '2026-12-05T15:00:00.000Z' } } })
  health(): { status: string; timestamp: string } {
    return { status: 'UP', timestamp: new Date().toISOString() };
  }
}

/** La raíz del dominio lleva a la documentación. */
@Controller({ version: VERSION_NEUTRAL })
export class RootController {
  @Public()
  @Get()
  @Redirect('/api/docs', 302)
  @ApiExcludeEndpoint()
  root(): void {}
}
