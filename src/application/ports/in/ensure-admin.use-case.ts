import { EnsureAdminCommand } from '../../dto/command/user.commands';

/** Puerto de entrada: crear el administrador inicial si todavía no existe. */
export abstract class EnsureAdminUseCase {
  abstract execute(command: EnsureAdminCommand): Promise<'created' | 'exists'>;
}
