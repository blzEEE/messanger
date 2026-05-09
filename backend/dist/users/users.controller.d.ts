import { UsersService } from './users.service';
import { User } from './entities/user.entity';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getMe(user: User): Omit<User, "passwordHash">;
    updateMe(user: User, body: {
        username?: string;
        avatarUrl?: string;
    }): Promise<Omit<User, "passwordHash">>;
    search(q: string): Promise<Omit<User, "passwordHash">[]>;
    getUser(id: string): Promise<Omit<User, "passwordHash">>;
}
