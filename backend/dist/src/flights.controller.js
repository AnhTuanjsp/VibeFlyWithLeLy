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
exports.FlightsController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
let FlightsController = class FlightsController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAirports(search) {
        if (search) {
            return this.prisma.airport.findMany({
                where: {
                    OR: [
                        { code: { contains: search } },
                        { name: { contains: search } },
                        { city: { contains: search } },
                    ],
                },
            });
        }
        return this.prisma.airport.findMany();
    }
    async searchFlights(from, to, date, cabinClass) {
        if (!from || !to || !date) {
            throw new common_1.HttpException('Missing required parameters: from, to, date', common_1.HttpStatus.BAD_REQUEST);
        }
        const startOfDay = new Date(`${date}T00:00:00.000Z`);
        const endOfDay = new Date(`${date}T23:59:59.999Z`);
        if (isNaN(startOfDay.getTime())) {
            throw new common_1.HttpException('Invalid date format. Use YYYY-MM-DD', common_1.HttpStatus.BAD_REQUEST);
        }
        try {
            const flights = await this.prisma.flight.findMany({
                where: {
                    departureAirportCode: from,
                    arrivalAirportCode: to,
                    departureTime: {
                        gte: startOfDay,
                        lte: endOfDay,
                    },
                },
                include: {
                    airline: true,
                    departureAirport: true,
                    arrivalAirport: true,
                },
            });
            return flights.map((f) => {
                const isBusiness = cabinClass === 'business';
                const priceBase = isBusiness ? f.priceBase * 2 : f.priceBase;
                return {
                    id: f.id,
                    flightNumber: f.flightNumber,
                    airlineName: f.airline.name,
                    airlineCode: f.airlineCode,
                    logoUrl: f.airline.logoUrl,
                    departureTime: f.departureTime.toISOString().substring(11, 16),
                    arrivalTime: f.arrivalTime.toISOString().substring(11, 16),
                    duration: this.calculateDuration(f.departureTime, f.arrivalTime),
                    priceBase,
                    priceTax: f.priceTax,
                    seatsAvailable: f.seatsAvailable,
                    aircraftType: f.aircraftType,
                };
            });
        }
        catch (e) {
            throw new common_1.HttpException('Database query failed', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    calculateDuration(departure, arrival) {
        const diffMs = arrival.getTime() - departure.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        return `${hours}h ${mins}m`;
    }
};
exports.FlightsController = FlightsController;
__decorate([
    (0, common_1.Get)('airports'),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FlightsController.prototype, "getAirports", null);
__decorate([
    (0, common_1.Get)('flights/search'),
    __param(0, (0, common_1.Query)('from')),
    __param(1, (0, common_1.Query)('to')),
    __param(2, (0, common_1.Query)('date')),
    __param(3, (0, common_1.Query)('cabinClass')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], FlightsController.prototype, "searchFlights", null);
exports.FlightsController = FlightsController = __decorate([
    (0, common_1.Controller)('api/v1'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FlightsController);
//# sourceMappingURL=flights.controller.js.map