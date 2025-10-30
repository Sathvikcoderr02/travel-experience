import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
type UserWithoutSensitiveData = Omit<User, 'password' | 'refreshTokens'>;
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly configService;
    constructor(usersService: UsersService, jwtService: JwtService, configService: ConfigService);
    validateUser(email: string, password: string): Promise<UserWithoutSensitiveData>;
    login(loginDto: LoginDto): Promise<{
        user: UserWithoutSensitiveData;
        accessToken: string;
        refreshToken: string;
    }>;
    register(registerDto: RegisterDto): Promise<UserWithoutSensitiveData>;
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    private updateRefreshToken;
    private generateTokens;
    logout(userId: string): Promise<void>;
}
export {};
