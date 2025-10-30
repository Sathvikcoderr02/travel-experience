"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcrypt"));
const user_schema_1 = require("../users/schemas/user.schema");
const users_service_1 = require("../users/users.service");
let AuthService = class AuthService {
    usersService;
    jwtService;
    configService;
    constructor(usersService, jwtService, configService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async validateUser(email, password) {
        try {
            const user = await this.usersService.findByEmail(email, true);
            if (!user || !user.password) {
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
            const { password: _, refreshTokens, ...result } = user.toObject();
            return result;
        }
        catch (error) {
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new common_1.UnauthorizedException('Error validating user');
        }
    }
    async login(loginDto) {
        try {
            console.log('\n=== Login Attempt ===');
            console.log('Email:', loginDto.email);
            const user = await this.usersService.findByEmail(loginDto.email, true);
            if (!user) {
                console.log('❌ User not found');
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
            if (!user.password) {
                console.log('❌ No password set for user');
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
            console.log('🔑 Stored password hash:', user.password);
            console.log('🔑 Password being checked for:', loginDto.password);
            const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
            console.log('✅ Password valid:', isPasswordValid);
            if (!isPasswordValid) {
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
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
            if (!user.isEmailVerified) {
                user.isEmailVerified = true;
                await user.save();
            }
            const tokens = await this.generateTokens(user);
            if (!user._id) {
                throw new Error('User ID is missing');
            }
            const userId = typeof user._id === 'object' ? user._id.toString() : String(user._id);
            await this.updateRefreshToken(userId, tokens.refreshToken);
            const { password: _, refreshTokens: __, ...userWithoutSensitiveData } = user.toObject();
            return {
                user: userWithoutSensitiveData,
                ...tokens,
            };
        }
        catch (error) {
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new common_1.BadRequestException('Error during login');
        }
    }
    async register(registerDto) {
        try {
            const existingUser = await this.usersService.findByEmail(registerDto.email);
            if (existingUser) {
                throw new common_1.BadRequestException('Email already exists');
            }
            const hashedPassword = await bcrypt.hash(registerDto.password, 10);
            const userData = {
                ...registerDto,
                password: hashedPassword,
                role: user_schema_1.UserRole.USER,
            };
            const newUser = await this.usersService.create(userData);
            const { password, refreshTokens, ...userWithoutSensitiveData } = newUser.toObject();
            return userWithoutSensitiveData;
        }
        catch (error) {
            if (error.code === 11000 || error instanceof common_1.BadRequestException) {
                throw new common_1.BadRequestException('Email already exists');
            }
            throw new common_1.BadRequestException('Error creating user');
        }
    }
    async refreshToken(refreshToken) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('JWT_SECRET'),
            });
            const user = await this.usersService.findById(payload.sub, true);
            if (!user || !user.refreshTokens || !user.refreshTokens[0]) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const refreshTokenMatches = await bcrypt.compare(refreshToken, user.refreshTokens[0]);
            if (!refreshTokenMatches) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const tokens = await this.generateTokens(user);
            if (!user._id) {
                throw new common_1.BadRequestException('Invalid user ID');
            }
            const userIdString = typeof user._id === 'object'
                ? user._id.toString()
                : String(user._id);
            await this.updateRefreshToken(userIdString, tokens.refreshToken);
            return tokens;
        }
        catch (error) {
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new common_1.BadRequestException('Error refreshing tokens');
        }
    }
    async updateRefreshToken(userId, refreshToken) {
        try {
            const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
            await this.usersService.update(userId, {
                $set: { refreshTokens: [hashedRefreshToken] },
            });
        }
        catch (error) {
            throw new common_1.BadRequestException('Error updating refresh token');
        }
    }
    async generateTokens(user) {
        try {
            const payload = {
                email: user.email,
                sub: user._id?.toString() || user.id?.toString(),
                role: user.role,
            };
            const jwtSecret = this.configService.get('JWT_SECRET');
            if (!jwtSecret) {
                throw new Error('JWT_SECRET is not configured');
            }
            const [accessToken, refreshToken] = await Promise.all([
                this.jwtService.signAsync(payload, {
                    secret: jwtSecret,
                    expiresIn: '1d',
                }),
                this.jwtService.signAsync({ ...payload, isRefreshToken: true }, {
                    secret: jwtSecret,
                    expiresIn: '7d',
                }),
            ]);
            return {
                accessToken,
                refreshToken,
            };
        }
        catch (err) {
            throw new Error('Error generating tokens');
        }
    }
    async logout(userId) {
        await this.usersService.update(userId, { refreshTokens: [] });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map