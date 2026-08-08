import { PrismaService } from './prisma.service';
export declare class FlightsController {
    private prisma;
    constructor(prisma: PrismaService);
    getAirports(search?: string): Promise<{
        code: string;
        name: string;
        city: string;
        country: string;
    }[]>;
    searchFlights(from: string, to: string, date: string, cabinClass?: string): Promise<{
        id: any;
        flightNumber: any;
        airlineName: any;
        airlineCode: any;
        logoUrl: any;
        departureTime: any;
        arrivalTime: any;
        duration: string;
        priceBase: any;
        priceTax: any;
        seatsAvailable: any;
        aircraftType: any;
    }[]>;
    private calculateDuration;
}
