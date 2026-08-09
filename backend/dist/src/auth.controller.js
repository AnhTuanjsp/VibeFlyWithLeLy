"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const hash_utils_1 = require("./hash.utils");
const jwt_utils_1 = require("./jwt.utils");
let AuthController = class AuthController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async register(dto) {
        if (!dto.email || !dto.name) {
            throw new common_1.HttpException('Missing required registration details', common_1.HttpStatus.BAD_REQUEST);
        }
        const cleanEmail = dto.email.trim().toLowerCase();
        const existingUser = await this.prisma.user.findUnique({
            where: { email: cleanEmail },
        });
        if (existingUser) {
            throw new common_1.HttpException('Email already registered', common_1.HttpStatus.CONFLICT);
        }
        let passwordHash = null;
        if (dto.password) {
            passwordHash = (0, hash_utils_1.hashPassword)(dto.password);
        }
        try {
            const user = await this.prisma.user.create({
                data: {
                    email: cleanEmail,
                    password: passwordHash,
                    name: dto.name,
                    role: 'CUSTOMER',
                },
            });
            const token = (0, jwt_utils_1.signJwt)({ id: user.id, email: user.email, role: user.role });
            return {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                },
            };
        }
        catch (e) {
            throw new common_1.HttpException('Failed to register user: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async login(dto) {
        if (!dto.email || !dto.password) {
            throw new common_1.HttpException('Missing email or password', common_1.HttpStatus.BAD_REQUEST);
        }
        const cleanEmail = dto.email.trim().toLowerCase();
        const user = await this.prisma.user.findUnique({
            where: { email: cleanEmail },
        });
        if (!user || !user.password) {
            throw new common_1.HttpException('Invalid email or password', common_1.HttpStatus.UNAUTHORIZED);
        }
        const isPasswordValid = (0, hash_utils_1.verifyPassword)(dto.password, user.password);
        if (!isPasswordValid) {
            throw new common_1.HttpException('Invalid email or password', common_1.HttpStatus.UNAUTHORIZED);
        }
        const token = (0, jwt_utils_1.signJwt)({ id: user.id, email: user.email, role: user.role });
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        };
    }
    async googleLogin(dto) {
        if (!dto.email || !dto.name) {
            throw new common_1.HttpException('Missing email or name from Google identity provider', common_1.HttpStatus.BAD_REQUEST);
        }
        const cleanEmail = dto.email.trim().toLowerCase();
        try {
            let user = await this.prisma.user.findUnique({
                where: { email: cleanEmail },
            });
            if (!user) {
                user = await this.prisma.user.create({
                    data: {
                        email: cleanEmail,
                        name: dto.name,
                        role: 'CUSTOMER',
                        password: null,
                    },
                });
            }
            const token = (0, jwt_utils_1.signJwt)({ id: user.id, email: user.email, role: user.role });
            return {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                },
            };
        }
        catch (e) {
            throw new common_1.HttpException('OAuth verification failed: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getProfile(req) {
        const user = await this.getAuthenticatedUser(req);
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            createdAt: user.createdAt,
        };
    }
    async getAuthenticatedUser(req) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new common_1.HttpException('Unauthorized', common_1.HttpStatus.UNAUTHORIZED);
        }
        const token = authHeader.split(' ')[1];
        const payload = (0, jwt_utils_1.verifyJwt)(token);
        if (!payload || !payload.id) {
            throw new common_1.HttpException('Invalid session or session expired', common_1.HttpStatus.UNAUTHORIZED);
        }
        const user = await this.prisma.user.findUnique({
            where: { id: payload.id },
        });
        if (!user) {
            throw new common_1.HttpException('User not found', common_1.HttpStatus.UNAUTHORIZED);
        }
        return user;
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('google-login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "googleLogin", null);
__decorate([
    (0, common_1.Get)('profile'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getProfile", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('api/v1/auth'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map