/** Datos para crear un usuario (los envía un ADMIN). */
export interface CreateUserCommand {
  readonly nombre: string;
  readonly email: string;
  readonly password: string;
  readonly rol: string;
  readonly estado?: string;
}

/** Datos para actualizar un usuario. Solo cambia lo que venga definido. */
export interface UpdateUserCommand {
  readonly id: string;
  readonly nombre?: string;
  readonly email?: string;
  readonly password?: string;
  readonly rol?: string;
  readonly estado?: string;
}

export interface DeleteUserCommand {
  readonly id: string;
}

/** Usuario administrador inicial, leído de variables de entorno al arrancar. */
export interface EnsureAdminCommand {
  readonly nombre: string;
  readonly email: string;
  readonly password: string;
}
