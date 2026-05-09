import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
export declare class UsersService {
    private usersRepo;
    constructor(usersRepo: Repository<User>);
    create(username: string, email: string, password: string): Promise<User>;
    findById(id: string): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    updateProfile(id: string, updates: Partial<Pick<User, 'username' | 'avatarUrl'>>): Promise<User>;
    setOnlineStatus(id: string, isOnline: boolean): Promise<void>;
    search(query: string): Promise<User[]>;
    sanitize(user: User): Omit<User, 'passwordHash'>;
}
