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
import { CreateCarreraTaxiUseCase } from '../../../../../application/ports/in/create-carrera-taxi.use-case';
import { DeleteCarreraTaxiUseCase } from '../../../../../application/ports/in/delete-carrera-taxi.use-case';
import { GetAllCarrerasTaxiUseCase } from '../../../../../application/ports/in/get-all-carreras-taxi.use-case';
import { GetCarreraTaxiByIdUseCase } from '../../../../../application/ports/in/get-carrera-taxi-by-id.use-case';
import { UpdateCarreraTaxiUseCase } from '../../../../../application/ports/in/update-carrera-taxi.use-case';
import { UserRole } from '../../../../../domain/constants/user-role.constants';
import { ActorRequest } from '../../../../../application/dto/request/actor.request';
import { CreateCarreraTaxiRequest, UpdateCarreraTaxiRequest } from '../dto/request/carrera-taxi.requests';
import { CarreraTaxiRestResponse } from '../dto/response/carrera-taxi.rest-response';
import { CarreraTaxiRestMapper } from '../mappers/carrera-taxi-rest.mapper';
import { CurrentActor, Roles } from '../security/security.decorators';
import { ApiErrors } from '../swagger/api-docs.decorators';
import { BEARER_AUTH } from '../swagger/swagger.config';

const ID_PARAM = { name: 'id', description: 'Id (UUID) de la carrera.' };

/** Adaptador de entrada REST de carreras de taxi. Recibe la petición, llama al caso de uso y arma la respuesta. */
@ApiTags('Carreras de taxi')
@ApiBearerAuth(BEARER_AUTH)
@Controller({ path: 'carreras-taxi', version: '1' })
export class CarrerasTaxiController {
  constructor(
    private readonly createCarrera: CreateCarreraTaxiUseCase,
    private readonly getAllCarreras: GetAllCarrerasTaxiUseCase,
    private readonly getCarreraById: GetCarreraTaxiByIdUseCase,
    private readonly updateCarrera: UpdateCarreraTaxiUseCase,
    private readonly deleteCarrera: DeleteCarreraTaxiUseCase,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MEMBER)
  @ApiOperation({ summary: 'Registrar carrera (ADMIN, MEMBER)', description: 'La carrera queda registrada a nombre del usuario del token.' })
  @ApiCreatedResponse({ type: CarreraTaxiRestResponse })
  @ApiErrors(400, 401, 403)
  async create(@Body() request: CreateCarreraTaxiRequest, @CurrentActor() actor: ActorRequest): Promise<CarreraTaxiRestResponse> {
    const created = await this.createCarrera.execute(CarreraTaxiRestMapper.toCreateCommand(request), actor);
    return CarreraTaxiRestMapper.toResponse(created);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MEMBER, UserRole.REVIEWER)
  @ApiOperation({ summary: 'Listar carreras (todos los roles)' })
  @ApiOkResponse({ type: CarreraTaxiRestResponse, isArray: true })
  @ApiErrors(401)
  async findAll(): Promise<CarreraTaxiRestResponse[]> {
    return (await this.getAllCarreras.execute()).map(CarreraTaxiRestMapper.toResponse);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MEMBER, UserRole.REVIEWER)
  @ApiOperation({ summary: 'Consultar carrera (todos los roles)' })
  @ApiParam(ID_PARAM)
  @ApiOkResponse({ type: CarreraTaxiRestResponse })
  @ApiErrors(400, 401, 404)
  async findOne(@Param('id') id: string): Promise<CarreraTaxiRestResponse> {
    return CarreraTaxiRestMapper.toResponse(await this.getCarreraById.execute({ id }));
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MEMBER)
  @ApiOperation({ summary: 'Actualizar carrera (ADMIN, MEMBER)', description: 'Cambia solo los campos enviados. Un MEMBER solo edita las carreras que registró.' })
  @ApiParam(ID_PARAM)
  @ApiOkResponse({ type: CarreraTaxiRestResponse })
  @ApiErrors(400, 401, 403, 404)
  async update(
    @Param('id') id: string,
    @Body() request: UpdateCarreraTaxiRequest,
    @CurrentActor() actor: ActorRequest,
  ): Promise<CarreraTaxiRestResponse> {
    const updated = await this.updateCarrera.execute(CarreraTaxiRestMapper.toUpdateCommand(id, request), actor);
    return CarreraTaxiRestMapper.toResponse(updated);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar carrera (solo ADMIN)' })
  @ApiParam(ID_PARAM)
  @ApiNoContentResponse({ description: 'Eliminada.' })
  @ApiErrors(400, 401, 403, 404)
  async remove(@Param('id') id: string): Promise<void> {
    await this.deleteCarrera.execute({ id });
  }
}
