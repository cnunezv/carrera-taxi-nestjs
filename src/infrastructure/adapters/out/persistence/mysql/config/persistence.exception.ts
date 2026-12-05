/** Falla técnica de la base de datos. El punto de entrada la responde como 500 sin mostrar detalles. */
export class PersistenceException extends Error {
  constructor(operation: string, cause: unknown) {
    super(`Falló la operación de base de datos: ${operation}.`, { cause });
    this.name = 'PersistenceException';
  }
}
