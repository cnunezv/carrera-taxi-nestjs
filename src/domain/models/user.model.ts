import { UserRole } from '../constants/user-role.constants';
import { UserStatus } from '../constants/user-status.constants';
import { PasswordHash, UserEmail, UserId, UserName, UserRoleValue, UserStatusValue } from '../value-objects';

export interface UserProps {
  id: UserId;
  nombre: UserName;
  email: UserEmail;
  passwordHash: PasswordHash;
  rol: UserRoleValue;
  estado: UserStatusValue;
  creadoEn: Date;
  actualizadoEn: Date;
}

export interface UserChanges {
  nombre?: UserName;
  email?: UserEmail;
  passwordHash?: PasswordHash;
  rol?: UserRoleValue;
  estado?: UserStatusValue;
}

/** Usuario del sistema. Es inmutable: cada cambio devuelve un usuario nuevo. */
export class UserModel {
  private constructor(private readonly props: UserProps) {
    Object.freeze(this);
  }

  static create(data: Omit<UserProps, 'id' | 'creadoEn' | 'actualizadoEn'>, now = new Date()): UserModel {
    return new UserModel({ ...data, id: UserId.generate(), creadoEn: now, actualizadoEn: now });
  }

  static restore(props: UserProps): UserModel {
    return new UserModel({ ...props });
  }

  get id(): UserId { return this.props.id; }
  get nombre(): UserName { return this.props.nombre; }
  get email(): UserEmail { return this.props.email; }
  get passwordHash(): PasswordHash { return this.props.passwordHash; }
  get rol(): UserRoleValue { return this.props.rol; }
  get estado(): UserStatusValue { return this.props.estado; }
  get creadoEn(): Date { return this.props.creadoEn; }
  get actualizadoEn(): Date { return this.props.actualizadoEn; }

  /** Regla: solo las cuentas activas pueden iniciar sesión. */
  canLogin(): boolean {
    return this.props.estado.isActive();
  }

  isAdmin(): boolean {
    return this.props.rol.value === UserRole.ADMIN;
  }

  isActive(): boolean {
    return this.props.estado.value === UserStatus.ACTIVE;
  }

  update(changes: UserChanges, now = new Date()): UserModel {
    const defined = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
    return new UserModel({ ...this.props, ...defined, actualizadoEn: now });
  }
}
