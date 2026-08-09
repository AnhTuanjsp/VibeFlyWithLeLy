import { PrismaService } from './prisma.service';
interface RegisterDto {
    email: string;
    password?: string;
    name: string;
}
interface LoginDto {
    email: string;
    password?: string;
}
interface GoogleLoginDto {
    email: string;
    name: string;
}
export declare class AuthController {
    private prisma;
    constructor(prisma: PrismaService);
    register(dto: RegisterDto): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
        };
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
        };
    }>;
    googleLogin(dto: GoogleLoginDto): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
        };
    }>;
    getProfile(req: any): Promise<{
        id: string;
        email: string;
        name: string;
        role: string;
        createdAt: Date;
    }>;
    private getAuthenticatedUser;
}
export {};
