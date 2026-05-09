import { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../users/entities/user.entity';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto, res: Response): Promise<{
        accessToken: string;
        user: Omit<User, "passwordHash">;
    }>;
    login(dto: LoginDto, res: Response): Promise<{
        accessToken: string;
        user: Omit<User, "passwordHash">;
    }>;
    refresh(req: Request, res: Response): Promise<Response<any, Record<string, any>> | {
        accessToken: string;
        user: Omit<User, "passwordHash">;
    }>;
    logout(res: Response): {
        message: string;
    };
    private setRefreshCookie;
}
