import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
export declare class AuthService {
    private usersService;
    private jwtService;
    private config;
    constructor(usersService: UsersService, jwtService: JwtService, config: ConfigService);
    register(username: string, email: string, password: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: Omit<User, "passwordHash">;
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: Omit<User, "passwordHash">;
    }>;
    refresh(userId: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: Omit<User, "passwordHash">;
    }>;
    private generateTokens;
}
