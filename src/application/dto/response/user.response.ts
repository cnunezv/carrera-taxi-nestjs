/** Usuario tal como sale de los casos de uso. No incluye la contraseña ni su hash. */
export interface UserResponse {
  readonly id: string;
  readonly nombre: string;
  readonly email: string;
  readonly rol: string;
  readonly estado: string;
  readonly creadoEn: Date;
  readonly actualizadoEn: Date;
}

export interface LoginResponse {
  readonly accessToken: string;
  readonly tokenType: 'Bearer';
  readonly expiresIn: number;
  readonly usuario: UserResponse;
}
