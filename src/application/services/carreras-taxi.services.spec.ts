import { InMemoryCarreraTaxiAdapter } from '../../../test/support/in-memory.adapters';
import { UserRole } from '../../domain/constants/user-role.constants';
import { ForbiddenOperationException } from '../../domain/exceptions/forbidden-operation.exception';
import { InvalidValueException } from '../../domain/exceptions/invalid-value.exception';
import { CarreraTaxiNotFoundException } from '../../domain/exceptions/not-found.exception';
import { Actor } from '../../domain/models/actor.model';
import { CarreraTaxiId, UserId } from '../../domain/value-objects';
import { CreateCarreraTaxiCommand } from '../dto/command/carrera-taxi.commands';
import { CreateCarreraTaxiService } from './create-carrera-taxi.service';
import { DeleteCarreraTaxiService } from './delete-carrera-taxi.service';
import { GetAllCarrerasTaxiService } from './get-all-carreras-taxi.service';
import { GetCarreraTaxiByIdService } from './get-carrera-taxi-by-id.service';
import { UpdateCarreraTaxiService } from './update-carrera-taxi.service';

const command: CreateCarreraTaxiCommand = {
  cliente: 'Pedro Pérez Julio',
  taxi: 'xmb-274',
  kilometros: 7.5,
  barrioInicio: 'El Recreo',
  barrioLlegada: 'Getsemaní',
  cantidadPasajeros: 2,
  taxista: 'Juan Carlos Gómez',
  precio: 15000,
  duracionMinutos: 30,
};

describe('Casos de uso de carreras de taxi', () => {
  let repo: InMemoryCarreraTaxiAdapter;
  const maria: Actor = { id: UserId.generate().value, role: UserRole.MEMBER };
  const luis: Actor = { id: UserId.generate().value, role: UserRole.MEMBER };
  const admin: Actor = { id: UserId.generate().value, role: UserRole.ADMIN };

  beforeEach(() => (repo = new InMemoryCarreraTaxiAdapter()));
  const crear = (actor = maria) => new CreateCarreraTaxiService(repo).execute(command, actor);

  it('registra la carrera a nombre de quien la crea y con la placa normalizada', async () => {
    const response = await crear();
    expect(response.taxi).toBe('XMB274');
    expect(response.registradaPor).toBe(maria.id);
    expect(response.precioPorKilometro).toBe(2000);
    expect(response.velocidadPromedioKmH).toBe(15);
    expect(repo.carreras.size).toBe(1);
  });

  it('no guarda una carrera que rompe las reglas del dominio', async () => {
    await expect(new CreateCarreraTaxiService(repo).execute({ ...command, cantidadPasajeros: 5 }, maria))
      .rejects.toThrow('La cantidad de pasajeros debe estar entre 1 y 4');
    await expect(new CreateCarreraTaxiService(repo).execute({ ...command, taxi: 'AB12' }, maria))
      .rejects.toBeInstanceOf(InvalidValueException);
    expect(repo.carreras.size).toBe(0);
  });

  it('consulta por id y lista', async () => {
    const { id } = await crear();
    expect((await new GetCarreraTaxiByIdService(repo).execute({ id })).cliente).toBe('Pedro Pérez Julio');
    expect(await new GetAllCarrerasTaxiService(repo).execute()).toHaveLength(1);
    await expect(new GetCarreraTaxiByIdService(repo).execute({ id: CarreraTaxiId.generate().value }))
      .rejects.toBeInstanceOf(CarreraTaxiNotFoundException);
  });

  it('actualiza solo lo enviado y recalcula los valores', async () => {
    const { id } = await crear();
    const updated = await new UpdateCarreraTaxiService(repo, repo).execute({ id, precio: 18000 }, maria);
    expect(updated.precio).toBe(18000);
    expect(updated.precioPorKilometro).toBe(2400);
    expect(updated.cliente).toBe('Pedro Pérez Julio');
  });

  it('un MEMBER no modifica carreras de otro; el ADMIN sí', async () => {
    const { id } = await crear(maria);
    const service = new UpdateCarreraTaxiService(repo, repo);
    await expect(service.execute({ id, precio: 1 }, luis)).rejects.toBeInstanceOf(ForbiddenOperationException);
    expect((await service.execute({ id, precio: 20000 }, admin)).precio).toBe(20000);
  });

  it('elimina y luego responde que no existe', async () => {
    const { id } = await crear();
    const service = new DeleteCarreraTaxiService(repo, repo);
    await service.execute({ id });
    await expect(service.execute({ id })).rejects.toBeInstanceOf(CarreraTaxiNotFoundException);
  });
});
