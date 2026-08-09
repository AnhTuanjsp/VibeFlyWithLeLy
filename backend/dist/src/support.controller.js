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
exports.SupportController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const jwt_utils_1 = require("./jwt.utils");
let SupportController = class SupportController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createTicket(dto, req) {
        if (!dto.name || !dto.email || !dto.phone || !dto.subject || !dto.message) {
            throw new common_1.HttpException('Missing required support ticket fields', common_1.HttpStatus.BAD_REQUEST);
        }
        let userId = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const payload = (0, jwt_utils_1.verifyJwt)(token);
            if (payload && payload.id) {
                userId = payload.id;
            }
        }
        try {
            const ticket = await this.prisma.supportTicket.create({
                data: {
                    name: dto.name,
                    email: dto.email.trim().toLowerCase(),
                    phone: dto.phone.trim(),
                    subject: dto.subject,
                    message: dto.message,
                    status: 'OPEN',
                    userId,
                    replies: {
                        create: {
                            sender: 'USER',
                            message: dto.message,
                        },
                    },
                },
                include: {
                    replies: true,
                },
            });
            return ticket;
        }
        catch (e) {
            throw new common_1.HttpException('Failed to create ticket: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getTicketDetails(id) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id },
            include: {
                replies: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!ticket) {
            throw new common_1.HttpException('Ticket not found', common_1.HttpStatus.NOT_FOUND);
        }
        return ticket;
    }
    async addReply(id, dto) {
        if (!dto.message) {
            throw new common_1.HttpException('Message cannot be empty', common_1.HttpStatus.BAD_REQUEST);
        }
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id },
        });
        if (!ticket) {
            throw new common_1.HttpException('Ticket not found', common_1.HttpStatus.NOT_FOUND);
        }
        try {
            const reply = await this.prisma.ticketReply.create({
                data: {
                    ticketId: id,
                    sender: 'USER',
                    message: dto.message,
                },
            });
            if (ticket.status === 'RESOLVED') {
                await this.prisma.supportTicket.update({
                    where: { id },
                    data: { status: 'IN_PROGRESS' },
                });
            }
            return reply;
        }
        catch (e) {
            throw new common_1.HttpException('Failed to send reply: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.SupportController = SupportController;
__decorate([
    (0, common_1.Post)('tickets'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SupportController.prototype, "createTicket", null);
__decorate([
    (0, common_1.Get)('tickets/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SupportController.prototype, "getTicketDetails", null);
__decorate([
    (0, common_1.Post)('tickets/:id/reply'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SupportController.prototype, "addReply", null);
exports.SupportController = SupportController = __decorate([
    (0, common_1.Controller)('api/v1/support'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SupportController);
//# sourceMappingURL=support.controller.js.map