import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

import { User, UserDocument, UserRole } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

type UserWithoutSensitiveData = Omit<User, 'password' | 'refreshTokens'>;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserWithoutSensitiveData> {
    try {
      const user = await this.usersService.findByEmail(email, true);
      if (!user || !user.password) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, refreshTokens, ...result } = user.toObject();
      return result as UserWithoutSensitiveData;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Error validating user');
    }
  }

  async login(loginDto: LoginDto): Promise<{
    user: UserWithoutSensitiveData;
    accessToken: string;
    refreshToken: string;
  }> {
    try {
      console.log('\n=== Login Attempt ===');
      console.log('Email:', loginDto.email);
      
      // Find user by email
      const user = await this.usersService.findByEmail(loginDto.email, true);
      
      if (!user) {
        console.log('❌ User not found');
        throw new UnauthorizedException('Invalid credentials');
      }
      
      if (!user.password) {
        console.log('❌ No password set for user');
        throw new UnauthorizedException('Invalid credentials');
      }

      console.log('🔑 Stored password hash:', user.password);
      console.log('🔑 Password being checked for:', loginDto.password);
      
      // Manually hash the input password with the same salt as the stored hash
      const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
      
      console.log('✅ Password valid:', isPasswordValid);
      
      if (!isPasswordValid) {
        // Try with a different comparison method as a fallback
        const hashParts = user.password.split('$');
        if (hashParts.length === 4) {
          const salt = `$${hashParts[1]}$${hashParts[2]}$`;
          const hashedPassword = await bcrypt.hash(loginDto.password, salt);
          console.log('🔄 Trying alternative comparison method...');
          console.log('🔄 Generated hash:', hashedPassword);
          console.log('🔄 Stored hash:   ', user.password);
          console.log('🔄 Match:', hashedPassword === user.password);
        }
        
        console.log('❌ Password validation failed');
        throw new UnauthorizedException('Invalid credentials');
      }

      // Auto-verify email for testing purposes
      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
        await user.save();
      }

      const tokens = await this.generateTokens(user);
      if (!user._id) {
        throw new Error('User ID is missing');
      }
      // Ensure proper stringification of MongoDB ObjectId
      const userId = typeof user._id === 'object' ? user._id.toString() : String(user._id);
      await this.updateRefreshToken(userId, tokens.refreshToken);

      // Convert to plain object and remove sensitive fields
      const { password: _, refreshTokens: __, ...userWithoutSensitiveData } = user.toObject();
      return {
        user: userWithoutSensitiveData as UserWithoutSensitiveData,
        ...tokens,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Error during login');
    }
  }

  async register(registerDto: RegisterDto): Promise<UserWithoutSensitiveData> {
    try {
      const existingUser = await this.usersService.findByEmail(registerDto.email);
      if (existingUser) {
        throw new BadRequestException('Email already exists');
      }

      const hashedPassword = await bcrypt.hash(registerDto.password, 10);
      
      const userData = {
        ...registerDto,
        password: hashedPassword,
        role: UserRole.USER, // Default role for new users
      };

      const newUser = await this.usersService.create(userData);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, refreshTokens, ...userWithoutSensitiveData } = newUser.toObject();
      return userWithoutSensitiveData as UserWithoutSensitiveData;
    } catch (error: any) {
      if (error.code === 11000 || error instanceof BadRequestException) {
        throw new BadRequestException('Email already exists');
      }
      throw new BadRequestException('Error creating user');
    }
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.usersService.findById(payload.sub, true);
      if (!user || !user.refreshTokens || !user.refreshTokens[0]) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const refreshTokenMatches = await bcrypt.compare(
        refreshToken,
        user.refreshTokens[0],
      );

      if (!refreshTokenMatches) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateTokens(user);
      
      // Ensure proper stringification of MongoDB ObjectId
      if (!user._id) {
        throw new BadRequestException('Invalid user ID');
      }
      const userIdString = typeof user._id === 'object' 
        ? user._id.toString() 
        : String(user._id);
        
      await this.updateRefreshToken(userIdString, tokens.refreshToken);

      return tokens;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Error refreshing tokens');
    }
  }

  private async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    try {
      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
      // Use $set operator for MongoDB update
      await this.usersService.update(userId, {
        $set: { refreshTokens: [hashedRefreshToken] } as any, // Temporary any to bypass type checking
      });
    } catch (error) {
      throw new BadRequestException('Error updating refresh token');
    }
  }

  private async generateTokens(
    user: UserDocument,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = {
        email: user.email,
        sub: user._id?.toString() || user.id?.toString(),
        role: user.role,
      };

      const jwtSecret = this.configService.get<string>('JWT_SECRET');
      if (!jwtSecret) {
        throw new Error('JWT_SECRET is not configured');
      }

      const [accessToken, refreshToken] = await Promise.all([
        this.jwtService.signAsync(payload, {
          secret: jwtSecret,
          expiresIn: '1d',
        }),
        this.jwtService.signAsync(
          { ...payload, isRefreshToken: true },
          {
            secret: jwtSecret,
            expiresIn: '7d',
          },
        ),
      ]);

      return {
        accessToken,
        refreshToken,
      };
    } catch (err) {
      throw new Error('Error generating tokens');
    }
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.update(userId, { refreshTokens: [] });
  }
}