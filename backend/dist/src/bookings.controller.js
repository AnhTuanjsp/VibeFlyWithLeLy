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
exports.BookingsController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const jwt_utils_1 = require("./jwt.utils");
let BookingsController = class BookingsController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createBooking(dto) {
        if (!dto.outboundFlightId || !dto.contactName || !dto.contactPhone || !dto.contactEmail || !dto.passengers || dto.passengers.length === 0) {
            throw new common_1.HttpException('Missing required booking parameters', common_1.HttpStatus.BAD_REQUEST);
        }
        try {
            const outboundFlight = await this.prisma.flight.findUnique({
                where: { id: dto.outboundFlightId },
            });
            if (!outboundFlight) {
                throw new common_1.HttpException('Outbound flight not found', common_1.HttpStatus.NOT_FOUND);
            }
            if (dto.inboundFlightId) {
                const inboundFlight = await this.prisma.flight.findUnique({
                    where: { id: dto.inboundFlightId },
                });
                if (!inboundFlight) {
                    throw new common_1.HttpException('Inbound flight not found', common_1.HttpStatus.NOT_FOUND);
                }
            }
            const pnrCode = await this.generateUniquePnr();
            const booking = await this.prisma.booking.create({
                data: {
                    pnrCode,
                    customerName: dto.contactName,
                    customerPhone: dto.contactPhone,
                    customerEmail: dto.contactEmail,
                    status: 'PENDING',
                    totalAmount: dto.totalAmount,
                    userId: dto.userId || null,
                    passengers: {
                        create: dto.passengers.map(p => ({
                            title: p.title,
                            fullName: p.fullName,
                            passengerType: p.passengerType,
                            identityNumber: p.idNumber || null,
                        })),
                    },
                    bookingFlights: {
                        create: [
                            {
                                flightId: dto.outboundFlightId,
                                legType: 'OUTBOUND',
                            },
                            ...(dto.inboundFlightId ? [{
                                    flightId: dto.inboundFlightId,
                                    legType: 'INBOUND',
                                }] : []),
                        ],
                    },
                },
                include: {
                    passengers: true,
                    bookingFlights: {
                        include: {
                            flight: true
                        }
                    }
                }
            });
            const subject = `[Bay Cùng Lê Ly] Đơn đặt vé ${booking.pnrCode} đang chờ thanh toán`;
            const body = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
          <div style="background: #1e3a8a; padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em;">✈️ BAY CÙNG LÊ LY</h1>
            <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 14px;">Mã đặt vé (PNR): <strong style="color: #f97316; font-size: 18px; letter-spacing: 0.05em;">${booking.pnrCode}</strong></p>
          </div>
          <div style="padding: 24px; background: white; color: #1e293b; line-height: 1.6;">
            <h2 style="color: #1e3a8a; margin-top: 0; font-size: 20px; font-weight: 700; border-bottom: 2px solid #eff6ff; padding-bottom: 8px;">ĐẶT VÉ THÀNH CÔNG - CHỜ THANH TOÁN</h2>
            <p>Chào quý khách <strong>${booking.customerName}</strong>,</p>
            <p>Yêu cầu giữ chỗ của quý khách đã được tiếp nhận thành công. Dưới đây là thông tin thanh toán chi tiết:</p>
            
            <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 16px; margin: 18px 0;">
              <p style="margin: 0 0 8px 0;"><strong>Tổng số tiền cần thanh toán:</strong> <span style="color: #f97316; font-size: 18px; font-weight: 700;">${booking.totalAmount.toLocaleString('vi-VN')} VND</span></p>
              <p style="margin: 0;"><strong>Nội dung chuyển khoản:</strong> Chuyển tiền đặt vé máy bay <strong>${booking.pnrCode}</strong></p>
            </div>
            
            <p>Vui lòng hoàn tất quét mã QR thanh toán giả lập trên giao diện thanh toán trong vòng <strong>15 phút</strong> để kích hoạt trạng thái Đã xác nhận và tiến hành xuất vé máy bay chính thức.</p>
          </div>
          <div style="background: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
            Mọi thông tin hỗ trợ vui lòng gọi điện Hotline: 1900 1234.
          </div>
        </div>
      `;
            await this.prisma.emailLog.create({
                data: {
                    to: booking.customerEmail,
                    subject,
                    body,
                }
            });
            return {
                id: booking.id,
                pnrCode: booking.pnrCode,
                status: booking.status,
                totalAmount: booking.totalAmount,
                customerName: booking.customerName,
            };
        }
        catch (e) {
            if (e instanceof common_1.HttpException)
                throw e;
            throw new common_1.HttpException('Failed to create booking: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getMyBookings(req) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new common_1.HttpException('Unauthorized', common_1.HttpStatus.UNAUTHORIZED);
        }
        const token = authHeader.split(' ')[1];
        const payload = (0, jwt_utils_1.verifyJwt)(token);
        if (!payload || !payload.id) {
            throw new common_1.HttpException('Invalid session or session expired', common_1.HttpStatus.UNAUTHORIZED);
        }
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: payload.id }
            });
            if (!user) {
                throw new common_1.HttpException('User not found', common_1.HttpStatus.UNAUTHORIZED);
            }
            const bookings = await this.prisma.booking.findMany({
                where: {
                    OR: [
                        { userId: user.id },
                        { customerEmail: user.email },
                    ],
                },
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
                    },
                    passengers: true
                }
            });
            return bookings.map(b => {
                const outboundBookingFlight = b.bookingFlights.find((bf) => bf.legType === 'OUTBOUND');
                const inboundBookingFlight = b.bookingFlights.find((bf) => bf.legType === 'INBOUND');
                return {
                    id: b.id,
                    pnrCode: b.pnrCode,
                    customerName: b.customerName,
                    customerPhone: b.customerPhone,
                    customerEmail: b.customerEmail,
                    status: b.status,
                    totalAmount: b.totalAmount,
                    createdAt: b.createdAt,
                    outboundFlight: outboundBookingFlight ? outboundBookingFlight.flight : null,
                    inboundFlight: inboundBookingFlight ? inboundBookingFlight.flight : null,
                    passengers: b.passengers,
                };
            });
        }
        catch (e) {
            if (e instanceof common_1.HttpException)
                throw e;
            throw new common_1.HttpException('Failed to retrieve bookings: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async lookupBooking(pnr, contact) {
        if (!pnr || !contact) {
            throw new common_1.HttpException('Missing required parameters: pnr, contact', common_1.HttpStatus.BAD_REQUEST);
        }
        const uppercasePnr = pnr.trim().toUpperCase();
        const cleanContact = contact.trim();
        try {
            const booking = await this.prisma.booking.findFirst({
                where: {
                    pnrCode: uppercasePnr,
                    OR: [
                        { customerEmail: cleanContact },
                        { customerPhone: cleanContact },
                    ],
                },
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
            if (!booking) {
                throw new common_1.HttpException('Booking not found', common_1.HttpStatus.NOT_FOUND);
            }
            const outboundBookingFlight = booking.bookingFlights.find((bf) => bf.legType === 'OUTBOUND');
            const inboundBookingFlight = booking.bookingFlights.find((bf) => bf.legType === 'INBOUND');
            return {
                id: booking.id,
                pnrCode: booking.pnrCode,
                customerName: booking.customerName,
                customerPhone: booking.customerPhone,
                customerEmail: booking.customerEmail,
                status: booking.status,
                totalAmount: booking.totalAmount,
                createdAt: booking.createdAt,
                outboundFlight: outboundBookingFlight ? outboundBookingFlight.flight : null,
                inboundFlight: inboundBookingFlight ? inboundBookingFlight.flight : null,
                passengers: booking.passengers,
            };
        }
        catch (e) {
            if (e instanceof common_1.HttpException)
                throw e;
            throw new common_1.HttpException('Error looking up booking: ' + e.message, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async generateUniquePnr() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let pnr = '';
        let exists = true;
        while (exists) {
            pnr = 'LY';
            for (let i = 0; i < 4; i++) {
                pnr += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            const booking = await this.prisma.booking.findUnique({
                where: { pnrCode: pnr },
            });
            if (!booking) {
                exists = false;
            }
        }
        return pnr;
    }
};
exports.BookingsController = BookingsController;
__decorate([
    (0, common_1.Post)('bookings'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "createBooking", null);
__decorate([
    (0, common_1.Get)('bookings/my-bookings'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getMyBookings", null);
__decorate([
    (0, common_1.Get)('bookings/lookup'),
    __param(0, (0, common_1.Query)('pnr')),
    __param(1, (0, common_1.Query)('contact')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "lookupBooking", null);
exports.BookingsController = BookingsController = __decorate([
    (0, common_1.Controller)('api/v1'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BookingsController);
//# sourceMappingURL=bookings.controller.js.map