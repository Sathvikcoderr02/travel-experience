import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { RegisterDto } from '../auth/dto/register.dto';
export declare class UsersService {
    private userModel;
    constructor(userModel: Model<UserDocument>);
    create(createUserDto: RegisterDto): Promise<User>;
    findAll(): Promise<User[]>;
    findById(id: string, includePassword?: boolean): Promise<User | null>;
    findByEmail(email: string, includePassword?: boolean): Promise<User | null>;
    update(id: string, updateData: Partial<User>): Promise<User | null>;
    remove(id: string): Promise<void>;
    updateRefreshToken(userId: string, refreshToken: string): Promise<void>;
    removeRefreshToken(userId: string, refreshToken: string): Promise<void>;
}
