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
var SeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const hash_utils_1 = require("./hash.utils");
let SeedService = SeedService_1 = class SeedService {
    prisma;
    logger = new common_1.Logger(SeedService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async onModuleInit() {
        await this.seedAirports();
        await this.seedAirlines();
        await this.seedFlights();
        await this.seedUsers();
    }
    async seedAirports() {
        const count = await this.prisma.airport.count();
        if (count > 0)
            return;
        this.logger.log('Seeding airports...');
        const airports = [
            { code: 'HAN', name: 'Sân bay Quốc tế Nội Bài', city: 'Hà Nội', country: 'Việt Nam' },
            { code: 'SGN', name: 'Sân bay Quốc tế Tân Sơn Nhất', city: 'TP. Hồ Chí Minh', country: 'Việt Nam' },
            { code: 'DAD', name: 'Sân bay Quốc tế Đà Nẵng', city: 'Đà Nẵng', country: 'Việt Nam' },
            { code: 'CXR', name: 'Sân bay Quốc tế Cam Ranh', city: 'Nha Trang', country: 'Việt Nam' },
            { code: 'PQC', name: 'Sân bay Quốc tế Phú Quốc', city: 'Phú Quốc', country: 'Việt Nam' },
        ];
        await this.prisma.airport.createMany({ data: airports });
        this.logger.log('Airports seeded successfully.');
    }
    async seedAirlines() {
        const count = await this.prisma.airline.count();
        if (count > 0)
            return;
        this.logger.log('Seeding airlines...');
        const airlines = [
            { code: 'VN', name: 'Vietnam Airlines', logoUrl: '✈️' },
            { code: 'VJ', name: 'Vietjet Air', logoUrl: '✈️' },
            { code: 'QH', name: 'Bamboo Airways', logoUrl: '✈️' },
        ];
        await this.prisma.airline.createMany({ data: airlines });
        this.logger.log('Airlines seeded successfully.');
    }
    async seedFlights() {
        const count = await this.prisma.flight.count();
        if (count > 0)
            return;
        this.logger.log('Seeding flights (this might take a few seconds)...');
        const airports = ['HAN', 'SGN', 'DAD', 'CXR', 'PQC'];
        const airlines = [
            { code: 'VN', name: 'Vietnam Airlines', basePrice: 1200000, tax: 350000, type: 'Boeing 787' },
            { code: 'VJ', name: 'Vietjet Air', basePrice: 600000, tax: 290000, type: 'Airbus A321' },
            { code: 'QH', name: 'Bamboo Airways', basePrice: 950000, tax: 320000, type: 'Airbus A320' },
        ];
        const startDate = new Date('2026-08-09T00:00:00.000Z');
        const flightsToCreate = [];
        for (let day = 0; day < 65; day++) {
            const currentDate = new Date(startDate.getTime() + day * 24 * 60 * 60 * 1000);
            const dateStr = currentDate.toISOString().split('T')[0];
            for (const from of airports) {
                for (const to of airports) {
                    if (from === to)
                        continue;
                    const isBusyRoute = (from === 'HAN' && to === 'SGN') || (from === 'SGN' && to === 'HAN');
                    const flightsCount = isBusyRoute ? 3 : 2;
                    for (let i = 0; i < flightsCount; i++) {
                        const airline = airlines[i % airlines.length];
                        const departureHour = 6 + i * 5 + (from.charCodeAt(0) % 3);
                        const departureMinute = (to.charCodeAt(0) % 4) * 15;
                        const depTime = new Date(`${dateStr}T${departureHour.toString().padStart(2, '0')}:${departureMinute.toString().padStart(2, '0')}:00.000Z`);
                        const arrTime = new Date(depTime.getTime() + (2 * 60 + 15) * 60 * 1000);
                        const flightNumberCode = from.charCodeAt(0) + to.charCodeAt(0) + i * 10;
                        const flightNumber = `${airline.code}${flightNumberCode}`;
                        const dayOfWeek = depTime.getDay();
                        const weekendPremium = (dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6) ? 150000 : 0;
                        flightsToCreate.push({
                            flightNumber,
                            airlineCode: airline.code,
                            departureAirportCode: from,
                            arrivalAirportCode: to,
                            departureTime: depTime,
                            arrivalTime: arrTime,
                            priceBase: airline.basePrice + weekendPremium,
                            priceTax: airline.tax,
                            seatsAvailable: 10 + (flightNumberCode % 40),
                            aircraftType: airline.type,
                        });
                    }
                }
            }
        }
        const chunkSize = 200;
        for (let i = 0; i < flightsToCreate.length; i += chunkSize) {
            const chunk = flightsToCreate.slice(i, i + chunkSize);
            await this.prisma.flight.createMany({ data: chunk });
        }
        const totalCreated = await this.prisma.flight.count();
        this.logger.log(`Flights seeded successfully. Total flights: ${totalCreated}`);
    }
    async seedUsers() {
        const count = await this.prisma.user.count();
        if (count > 0)
            return;
        this.logger.log('Seeding users...');
        const adminPasswordHash = (0, hash_utils_1.hashPassword)('adminpassword');
        const customerPasswordHash = (0, hash_utils_1.hashPassword)('customerpassword');
        await this.prisma.user.createMany({
            data: [
                {
                    email: 'admin@baycunglely.vn',
                    name: 'Quản trị viên Lê Ly',
                    password: adminPasswordHash,
                    role: 'ADMIN',
                },
                {
                    email: 'khachhang@gmail.com',
                    name: 'Khách Hàng Thân Thiết',
                    password: customerPasswordHash,
                    role: 'CUSTOMER',
                },
            ],
        });
        this.logger.log('Users seeded successfully.');
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = SeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SeedService);
//# sourceMappingURL=seed.service.js.map