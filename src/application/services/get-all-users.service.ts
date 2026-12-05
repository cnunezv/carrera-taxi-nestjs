import { GetAllUsersPort } from '../../domain/ports/out';
import { UserResponse } from '../dto/response/user.response';
import { UserApplicationMapper } from '../mappers/user-application.mapper';
import { GetAllUsersUseCase } from '../ports/in/get-all-users.use-case';

export class GetAllUsersService implements GetAllUsersUseCase {
  constructor(private readonly getAllUsers: GetAllUsersPort) {}

  async execute(): Promise<UserResponse[]> {
    const users = await this.getAllUsers.getAll();
    return users.map(UserApplicationMapper.toResponse);
  }
}
