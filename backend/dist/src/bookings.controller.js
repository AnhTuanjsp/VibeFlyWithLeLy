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