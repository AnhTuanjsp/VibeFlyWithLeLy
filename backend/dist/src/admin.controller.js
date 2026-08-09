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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const jwt_utils_1 = require("./jwt.utils");
let AdminController = class AdminController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardStats(req) {
        await this.verifyAdmin(req);
        const totalBookings = await this.prisma.booking.count();
        const bookingsByStatus = await this.prisma.booking.groupBy({
            by: ['status'],
            _count: true,
        });
        const totalRevenueAggregate = await this.prisma.booking.aggregate({
            where: { status: 'CONFIRMED' },
            _sum: { totalAmount: true },
        });
        const totalRevenue = totalRevenueAggregate._sum.totalAmount || 0;
        const recentBookings = await this.prisma.booking.findMany({
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                bookingFlights: {
                    include: {
                        flight: {
                            include: {
                                airline: true,
                                departureAirport: true,
                                arrivalAirport: true,
                            }
                        }
                    }
                }
            }
        });
        const confirmedBookings = await this.prisma.booking.findMany({
            where: { status: 'CONFIRMED' },
            include: {
                bookingFlights: {
                    include: {
                        flight: true,
                    }
                }
            }
        });
        const airlineRevenue = {
            'Vietnam Airlines': 0,
            'Vietjet Air': 0,
            'Bamboo Airways': 0,
        };
        confirmedBookings.forEach(b => {
            const legs = b.bookingFlights.length;
            if (legs > 0) {
                const share = b.totalAmount / legs;
                b.bookingFlights.forEach(bf => {
                    const code = bf.flight.airlineCode;
                    const name = code === 'VN' ? 'Vietnam Airlines' : (code === 'VJ' ? 'Vietjet Air' : 'Bamboo Airways');
                    airlineRevenue[name] = (airlineRevenue[name] || 0) + share;
                });
            }
        });
        return {
            totalBookings,
            totalRevenue,
            statusCounts: {
                PENDING: bookingsByStatus.find(s => s.status === 'PENDING')?._count || 0,
                CONFIRMED: bookingsByStatus.find(s => s.status === 'CONFIRMED')?._count || 0,
                CANCELLED: bookingsByStatus.find(s => s.status === 'CANCELLED')?._count || 0,
            },
            airlineRevenue,
            recentBookings,
        };
    }
    async listBookings(q, status, req) {
        await this.verifyAdmin(req);
        const whereClause = {};
        if (status && status !== 'ALL') {
            whereClause.status = status;
        }
        if (q) {
            const query = q.trim();
            whereClause.OR = [
                { pnrCode: { contains: query } },
                { customerName: { contains: query } },
                { customerEmail: { contains: query } },
                { customerPhone: { contains: query } },
            ];
        }
        const bookings = await this.prisma.booking.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            include: {
                passengers: true,
                bookingFlights: {
                    include: {
                        flight: {
                            include: {
                                airline: true,
                                departureAirport: true,
                                arrivalAirport: true,
                            }
                        }
                    }
                }
            }
        });
        return bookings;
    }
    async updateBookingStatus(id, dto, req) {
        await this.verifyAdmin(req);
        if (!['PENDING', 'CONFIRMED', 'CANCELLED'].includes(dto.status)) {
            throw new common_1.HttpException('Invalid status state', common_1.HttpStatus.BAD_REQUEST);
        }
        const booking = await this.prisma.booking.update({
            where: { id },
            data: { status: dto.status },
            include: {
                bookingFlights: {
                    include: {
                        flight: {
                            include: {
                                departureAirport: true,
                                arrivalAirport: true,
                            }
                        }
                    }
                },
                passengers: true,
            }
        });
        let subject = '';
        let body = '';
        if (dto.status === 'CONFIRMED') {
            subject = `[Bay Cùng Lê Ly] Vé điện tử PNR: ${booking.pnrCode} đã được xuất thành công`;
            body = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
          <div style="background: #1e3a8a; padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em;">✈️ BAY CÙNG LÊ LY</h1>
            <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 14px;">Mã đặt vé (PNR): <strong style="color: #f97316; font-size: 18px; letter-spacing: 0.05em;">${booking.pnrCode}</strong></p>
          </div>
          <div style="padding: 24px; background: white; color: #1e293b; line-height: 1.6;">
            <h2 style="color: #1e3a8a; margin-top: 0; font-size: 20px; font-weight: 700; border-bottom: 2px solid #eff6ff; padding-bottom: 8px;">XÁC NHẬN XUẤT VÉ ĐIỆN TỬ</h2>
            <p>Chào quý khách <strong>${booking.customerName}</strong>,</p>
            <p>Yêu cầu đặt vé của quý khách đã được duyệt và thanh toán thành công. Dưới đây là thông tin vé máy bay điện tử chính thức của quý khách:</p>
            
            <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 16px; margin: 18px 0;">
              <h3 style="color: #0f172a; margin-top: 0; font-size: 16px;">Chi tiết hành trình:</h3>
              ${booking.bookingFlights.map((bf, idx) => `
                <div style="margin-bottom: ${idx === booking.bookingFlights.length - 1 ? '0' : '16px'};">
                  <p style="margin: 0; font-weight: 700; color: #f97316;">${bf.legType === 'OUTBOUND' ? 'LƯỢT ĐI' : 'LƯỢT VỀ'} (${bf.flight.flightNumber})</p>
                  <p style="margin: 4px 0 0 0;"><strong>Chặng bay:</strong> ${bf.flight.departureAirportCode} (${bf.flight.departureAirport.city}) &rarr; ${bf.flight.arrivalAirportCode} (${bf.flight.arrivalAirport.city})</p>
                  <p style="margin: 4px 0 0 0;"><strong>Giờ đi:</strong> ${new Date(bf.flight.departureTime).toLocaleString('vi-VN')}</p>
                  <p style="margin: 4px 0 0 0;"><strong>Giờ đến:</strong> ${new Date(bf.flight.arrivalTime).toLocaleString('vi-VN')}</p>
                </div>
              `).join('<hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 12px 0;">')}
            </div>

            <p style="margin-bottom: 4px;"><strong>Hành khách bay:</strong></p>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px;">
              <thead>
                <tr style="background: #f1f5f9;">
                  <th style="border: 1px solid #e2e8f0; padding: 8px; text-align: left; font-size: 14px;">Danh xưng</th>
                  <th style="border: 1px solid #e2e8f0; padding: 8px; text-align: left; font-size: 14px;">Họ và Tên</th>
                  <th style="border: 1px solid #e2e8f0; padding: 8px; text-align: left; font-size: 14px;">Loại khách</th>
                </tr>
              </thead>
              <tbody>
                ${booking.passengers.map(p => `
                  <tr>
                    <td style="border: 1px solid #e2e8f0; padding: 8px; font-size: 14px;">${p.title}</td>
                    <td style="border: 1px solid #e2e8f0; padding: 8px; font-size: 14px; font-weight: 600; text-transform: uppercase;">${p.fullName}</td>
                    <td style="border: 1px solid #e2e8f0; padding: 8px; font-size: 14px;">${p.passengerType === 'ADULT' ? 'Người lớn' : (p.passengerType === 'CHILD' ? 'Trẻ em' : 'Em bé')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <p style="margin: 0;">Quý khách vui lòng có mặt tại sân bay trước giờ khởi hành ít nhất <strong>120 phút</strong> để thực hiện các thủ tục check-in theo quy định.</p>
          </div>
          <div style="background: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
            Nếu quý khách có bất kỳ câu hỏi nào, vui lòng liên hệ Hotline: <strong>1900 1234</strong> hoặc email: <strong>hotro@baycunglely.vn</strong>.
          </div>
        </div>
      `;
        }
        else if (dto.status === 'CANCELLED') {
            subject = `[Bay Cùng Lê Ly] Đơn đặt vé PNR: ${booking.pnrCode} đã bị HỦY`;
            body = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #fee2e2; border-radius: 12px; overflow: hidden;">
          <div style="background: #ef4444; padding: 20px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 22px;">❌ ĐƠN ĐẶT VÉ ĐÃ BỊ HỦY</h1>
            <p style="margin: 4px 0 0 0;">Mã đặt vé (PNR): <strong>${booking.pnrCode}</strong></p>
          </div>
          <div style="padding: 24px; background: white; color: #374151; line-height: 1.6;">
            <p>Chào quý khách <strong>${booking.customerName}</strong>,</p>
            <p>Chúng tôi xin thông báo đơn đặt vé mã <strong>${booking.pnrCode}</strong> của quý khách đã bị hủy trên hệ thống.</p>
            <p><strong>Lý do:</strong> Quá hạn thanh toán giữ chỗ 15 phút, giao dịch thất bại, hoặc theo yêu cầu chủ động từ quý khách.</p>
            <p>Nếu đây là sự nhầm lẫn hoặc quý khách vẫn có nhu cầu đi lại, vui lòng thực hiện đặt vé mới tại website <a href="http://localhost:3000" style="color: #3b82f6; text-decoration: none;">baycunglely.vn</a> hoặc liên hệ CSKH.</p>
          </div>
        </div>
      `;
        }
        if (subject) {
            await this.prisma.emailLog.create({
                data: {
                    to: booking.customerEmail,
                    subject,
                    body,
                }
            });
        }
        return booking;
    }
    async deleteBooking(id, req) {
        await this.verifyAdmin(req);
        await this.prisma.booking.delete({ where: { id } });
        return { success: true };
    }
    async listFlights(q, page = '1', limit = '20', req) {
        await this.verifyAdmin(req);
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;
        const whereClause = {};
        if (q) {
            const query = q.trim();
            whereClause.OR = [
                { flightNumber: { contains: query } },
                { departureAirportCode: { contains: query } },
                { arrivalAirportCode: { contains: query } },
                { aircraftType: { contains: query } },
            ];
        }
        const [flights, total] = await Promise.all([
            this.prisma.flight.findMany({
                where: whereClause,
                orderBy: { departureTime: 'desc' },
                skip,
                take: limitNum,
                include: {
                    airline: true,
                    departureAirport: true,
                    arrivalAirport: true,
                }
            }),
            this.prisma.flight.count({ where: whereClause }),
        ]);
        return { flights, total, page: pageNum, limit: limitNum };
    }
    async createFlight(dto, req) {
        await this.verifyAdmin(req);
        if (!dto.flightNumber || !dto.airlineCode || !dto.departureAirportCode || !dto.arrivalAirportCode || !dto.departureTime || !dto.arrivalTime || dto.priceBase === undefined) {
            throw new common_1.HttpException('Missing required fields for flight creation', common_1.HttpStatus.BAD_REQUEST);
        }
        try {
            const flight = await this.prisma.flight.create({
                data: {
                    flightNumber: dto.flightNumber.trim().toUpperCase(),
                    airlineCode: dto.airlineCode,
                    departureAirportCode: dto.departureAirportCode,
                    arrivalAirportCode: dto.arrivalAirportCode,
                    departureTime: new Date(dto.departureTime),
                    arrivalTime: new Date(dto.arrivalTime),
                    priceBase: Number(dto.priceBase),
                    priceTax: Number(dto.priceTax || 0),
                    seatsAvailable: Number(dto.seatsAvailable || 100),
                    aircraftType: dto.aircraftType || 'Airbus A321',
                },
            });
            return flight;
        }
        catch (e) {
            throw new common_1.HttpException('Failed to create flight: ' + e.message, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async updateFlight(id, dto, req) {
        await this.verifyAdmin(req);
        try {
            const flight = await this.prisma.flight.update({
                where: { id },
                data: {
                    flightNumber: dto.flightNumber?.trim().toUpperCase(),
                    airlineCode: dto.airlineCode,
                    departureAirportCode: dto.departureAirportCode,
                    arrivalAirportCode: dto.arrivalAirportCode,
                    departureTime: dto.departureTime ? new Date(dto.departureTime) : undefined,
                    arrivalTime: dto.arrivalTime ? new Date(dto.arrivalTime) : undefined,
                    priceBase: dto.priceBase !== undefined ? Number(dto.priceBase) : undefined,
                    priceTax: dto.priceTax !== undefined ? Number(dto.priceTax) : undefined,
                    seatsAvailable: dto.seatsAvailable !== undefined ? Number(dto.seatsAvailable) : undefined,
                    aircraftType: dto.aircraftType,
                },
            });
            return flight;
        }
        catch (e) {
            throw new common_1.HttpException('Failed to update flight: ' + e.message, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async deleteFlight(id, req) {
        await this.verifyAdmin(req);
        await this.prisma.flight.delete({ where: { id } });
        return { success: true };
    }
    async listEmailLogs(req) {
        await this.verifyAdmin(req);
        const emails = await this.prisma.emailLog.findMany({
            orderBy: { sentAt: 'desc' },
        });
        return emails;
    }
    async listSupportTickets(status, req) {
        await this.verifyAdmin(req);
        const where = {};
        if (status && status !== 'ALL') {
            where.status = status;
        }
        const tickets = await this.prisma.supportTicket.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                replies: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        return tickets;
    }
    async replyToTicket(id, dto, req) {
        await this.verifyAdmin(req);
        if (!dto.message) {
            throw new common_1.HttpException('Reply message cannot be empty', common_1.HttpStatus.BAD_REQUEST);
        }
        try {
            const [reply, ticket] = await this.prisma.$transaction([
                this.prisma.ticketReply.create({
                    data: {
                        ticketId: id,
                        sender: 'ADMIN',
                        message: dto.message,
                    },
                }),
                this.prisma.supportTicket.update({
                    where: { id },
                    data: {
                        status: dto.resolve ? 'RESOLVED' : 'IN_PROGRESS',
                    },
                }),
            ]);
            return { reply, ticket };
        }
        catch (e) {
            throw new common_1.HttpException('Failed to reply to ticket: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async verifyAdmin(req) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new common_1.HttpException('Unauthorized', common_1.HttpStatus.UNAUTHORIZED);
        }
        const token = authHeader.split(' ')[1];
        const payload = (0, jwt_utils_1.verifyJwt)(token);
        if (!payload || payload.role !== 'ADMIN') {
            throw new common_1.HttpException('Forbidden: Admin access only', common_1.HttpStatus.FORBIDDEN);
        }
        return payload;
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('dashboard/stats'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.Get)('bookings'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listBookings", null);
__decorate([
    (0, common_1.Patch)('bookings/:id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateBookingStatus", null);
__decorate([
    (0, common_1.Delete)('bookings/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteBooking", null);
__decorate([
    (0, common_1.Get)('flights'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listFlights", null);
__decorate([
    (0, common_1.Post)('flights'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createFlight", null);
__decorate([
    (0, common_1.Put)('flights/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateFlight", null);
__decorate([
    (0, common_1.Delete)('flights/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteFlight", null);
__decorate([
    (0, common_1.Get)('emails'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listEmailLogs", null);
__decorate([
    (0, common_1.Get)('support-tickets'),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listSupportTickets", null);
__decorate([
    (0, common_1.Post)('support-tickets/:id/reply'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "replyToTicket", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('api/v1/admin'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map