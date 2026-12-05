import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUserUseCase } from '../../../../../application/ports/in/create-user.use-case';
import { DeleteUserUseCase } from '../../../../../application/ports/in/delete-user.use-case';
import { GetAllUsersUseCase } from '../../../../../application/ports/in/get-all-users.use-case';
import { GetUserByIdUseCase } from '../../../../../application/ports/in/get-user-by-id.use-case';
import { UpdateUserUseCase } from '../../../../../application/ports/in/update-user.use-case';
import { UserRole } from '../../../../../domain/constants/user-role.constants';
import { ActorRequest } from '../../../../../application/dto/request/actor.request';
import { CreateUserRequest, UpdateUserRequest } from '../dto/request/user.requests';
import { UserRestResponse } from '../dto/response/user.rest-response';
import { UserRestMapper } from '../mappers/user-rest.mapper';
import { CurrentActor, Roles } from '../security/security.decorators';
import { ApiErrors } from '../swagger/api-docs.decorators';
import { BEARER_AUTH } from '../swagger/swagger.config';

const ID_PARAM = { name: 'id', description: 'Id (UUID) del usuario.' };

/** Adaptador de entrada REST de usuarios. Solo conoce los casos de uso. */
@ApiTags('Usuarios')
@ApiBearerAuth(BEARER_AUTH)
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(
    private readonly createUser: CreateUserUseCase,
    private readonly getAllUsers: GetAllUsersUseCase,
    private readonly getUserById: GetUserByIdUseCase,
    private readonly updateUser: UpdateUserUseCase,
    private readonly deleteUser: DeleteUserUseCase,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear usuario (ADMIN)', description: 'La contraseña se guarda como hash bcrypt y nunca se devuelve.' })
  @ApiCreatedResponse({ type: UserRestResponse })
  @ApiErrors(400, 401, 403, 409)
  async create(@Body() request: CreateUserRequest): Promise<UserRestResponse> {
    return UserRestMapper.toResponse(await this.createUser.execute(UserRestMapper.toCreateCommand(request)));
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Listar usuarios (ADMIN)' })
  @ApiOkResponse({ type: UserRestResponse, isArray: true })
  @ApiErrors(401, 403)
  async findAll(): Promise<UserRestResponse[]> {
    return (await this.getAllUsers.execute()).map(UserRestMapper.toResponse);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar usuario', description: 'El ADMIN consulta a cualquiera; los demás roles, solo a sí mismos.' })
  @ApiParam(ID_PARAM)
  @ApiOkResponse({ type: UserRestResponse })
  @ApiErrors(400, 401, 403, 404)
  async findOne(@Param('id') id: string, @CurrentActor() actor: ActorRequest): Promise<UserRestResponse> {
    return UserRestMapper.toResponse(await this.getUserById.execute({ id }, actor));
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar usuario',
    description: 'Cambia solo los campos enviados. Cada usuario edita sus datos; solo el ADMIN edita a otros y cambia rol o estado.',
  })
  @ApiParam(ID_PARAM)
  @ApiOkResponse({ type: UserRestResponse })
  @ApiErrors(400, 401, 403, 404, 409)
  async update(@Param('id') id: string, @Body() request: UpdateUserRequest, @CurrentActor() actor: ActorRequest): Promise<UserRestResponse> {
    return UserRestMapper.toResponse(await this.updateUser.execute(UserRestMapper.toUpdateCommand(id, request), actor));
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar usuario (ADMIN)', description: 'No se puede eliminar a uno mismo ni a un usuario con carreras registradas.' })
  @ApiParam(ID_PARAM)
  @ApiNoContentResponse({ description: 'Eliminado.' })
  @ApiErrors(400, 401, 403, 404, 409)
  async remove(@Param('id') id: string, @CurrentActor() actor: ActorRequest): Promise<void> {
    await this.deleteUser.execute({ id }, actor);
  }
}
