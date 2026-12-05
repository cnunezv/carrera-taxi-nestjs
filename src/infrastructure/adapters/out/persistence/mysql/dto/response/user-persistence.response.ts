import { RowDataPacket } from 'mysql2/promise';

/** Fila que se lee de la tabla usuarios. */
export interface UserPersistenceResponse extends RowDataPacket {
  id: string;
  nombre: string;
  email: string;
  password_hash: string;
  rol: string;
  estado: string;
  creado_en: Date;
  actualizado_en: Date;
}
