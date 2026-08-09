import { PrismaService } from './prisma.service';
interface PassengerDto {
    title: string;
    fullName: string;
    passengerType: string;
    idNumber?: string;
    dob?: string;
}
interface CreateBookingDto {
    outboundFlightId: string;
    inboundFlightId: string | null;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    cabinClass: string;
    totalAmount: number;
    passengers: PassengerDto[];
    userId?: string | null;
}
export declare class BookingsController {
    private prisma;
    constructor(prisma: PrismaService);
    createBooking(dto: CreateBookingDto): Promise<{
        id: string;
        pnrCode: string;
        status: string;
        totalAmount: number;
        customerName: string;
    }>;
    getMyBookings(req: any): Promise<{
        id: string;
        pnrCode: string;
        customerName: string;
        customerPhone: string;
        customerEmail: string;
        status: string;
        totalAmount: number;
        createdAt: Date;
        outboundFlight: ({
            airline: {
                name: string;
                code: string;
                logoUrl: string;
            };
            departureAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
            arrivalAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
        } & {
            id: string;
            flightNumber: string;
            airlineCode: string;
            departureAirportCode: string;
            arrivalAirportCode: string;
            departureTime: Date;
            arrivalTime: Date;
            priceBase: number;
            priceTax: number;
            seatsAvailable: number;
            aircraftType: string;
        }) | null;
        inboundFlight: ({
            airline: {
                name: string;
                code: string;
                logoUrl: string;
            };
            departureAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
            arrivalAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
        } & {
            id: string;
            flightNumber: string;
            airlineCode: string;
            departureAirportCode: string;
            arrivalAirportCode: string;
            departureTime: Date;
            arrivalTime: Date;
            priceBase: number;
            priceTax: number;
            seatsAvailable: number;
            aircraftType: string;
        }) | null;
        passengers: {
            id: string;
            bookingId: string;
            title: string;
            fullName: string;
            passengerType: string;
            identityNumber: string | null;
        }[];
    }[]>;
    lookupBooking(pnr: string, contact: string): Promise<{
        id: string;
        pnrCode: string;
        customerName: string;
        customerPhone: string;
        customerEmail: string;
        status: string;
        totalAmount: number;
        createdAt: Date;
        outboundFlight: ({
            airline: {
                name: string;
                code: string;
                logoUrl: string;
            };
            departureAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
            arrivalAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
        } & {
            id: string;
            flightNumber: string;
            airlineCode: string;
            departureAirportCode: string;
            arrivalAirportCode: string;
            departureTime: Date;
            arrivalTime: Date;
            priceBase: number;
            priceTax: number;
            seatsAvailable: number;
            aircraftType: string;
        }) | null;
        inboundFlight: ({
            airline: {
                name: string;
                code: string;
                logoUrl: string;
            };
            departureAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
            arrivalAirport: {
                name: string;
                code: string;
                city: string;
                country: string;
            };
        } & {
            id: string;
            flightNumber: string;
            airlineCode: string;
            departureAirportCode: string;
            arrivalAirportCode: string;
            departureTime: Date;
            arrivalTime: Date;
            priceBase: number;
            priceTax: number;
            seatsAvailable: number;
            aircraftType: string;
        }) | null;
        passengers: {
            id: string;
            bookingId: string;
            title: string;
            fullName: string;
            passengerType: string;
            identityNumber: string | null;
        }[];
    }>;
    private generateUniquePnr;
}
export {};
