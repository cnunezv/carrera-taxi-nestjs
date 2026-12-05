/** Fila que se escribe en la tabla usuarios. */
export interface UserPersistenceRequest {
  id: string;
  nombre: string;
  email: string;
  password_hash: string;
  rol: string;
  estado: string;
  creado_en: Date;
  actualizado_en: Date;
}
