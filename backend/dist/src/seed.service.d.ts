import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
export declare class SeedService implements OnModuleInit {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    onModuleInit(): Promise<void>;
    private seedAirports;
    private seedAirlines;
    private seedFlights;
    private seedUsers;
}
