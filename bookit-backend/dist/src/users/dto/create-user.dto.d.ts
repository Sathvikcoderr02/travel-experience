import { UserRole } from '../schemas/user.schema';
export declare class CreateUserDto {
    email: string;
    password: string;
    firstName: string;
    lastName?: string;
    role?: UserRole;
}
export type UserWithoutSensitiveData = Omit<CreateUserDto, 'password'> & {
    _id: string;
    email: string;
    firstName: string;
    lastName?: string;
    role: UserRole;
};
