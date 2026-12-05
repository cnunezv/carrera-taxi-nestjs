import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetUserByIdUseCase } from '../../../../../application/ports/in/get-user-by-id.use-case';
import { LoginUseCase } from '../../../../../application/ports/in/login.use-case';
import { ActorRequest } from '../../../../../application/dto/request/actor.request';
import { LoginRequest } from '../dto/request/login.request';
import { LoginRestResponse, UserRestResponse } from '../dto/response/user.rest-response';
import { UserRestMapper } from '../mappers/user-rest.mapper';
import { CurrentActor, Public } from '../security/security.decorators';
import { ApiErrors } from '../swagger/api-docs.decorators';
import { BEARER_AUTH } from '../swagger/swagger.config';

@ApiTags('Autenticación')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(
    private readonly login: LoginUseCase,
    private readonly getUserById: GetUserByIdUseCase,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión', description: 'Devuelve un JWT si el correo y la contraseña son correctos y la cuenta está activa.' })
  @ApiOkResponse({ type: LoginRestResponse })
  @ApiErrors(400, 401, 403)
  async loginUser(@Body() request: LoginRequest): Promise<LoginRestResponse> {
    return UserRestMapper.toLoginResponse(await this.login.execute({ email: request.email, password: request.password }));
  }

  @Get('me')
  @ApiBearerAuth(BEARER_AUTH)
  @ApiOperation({ summary: 'Usuario del token', description: 'Devuelve los datos del usuario dueño del JWT.' })
  @ApiOkResponse({ type: UserRestResponse })
  @ApiErrors(401)
  async me(@CurrentActor() actor: ActorRequest): Promise<UserRestResponse> {
    return UserRestMapper.toResponse(await this.getUserById.execute({ id: actor.id }, actor));
  }
}
