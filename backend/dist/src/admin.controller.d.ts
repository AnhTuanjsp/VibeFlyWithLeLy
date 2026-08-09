import { PrismaService } from './prisma.service';
export declare class AdminController {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboardStats(req: any): Promise<{
        totalBookings: number;
        totalRevenue: number;
        statusCounts: {
            PENDING: number;
            CONFIRMED: number;
            CANCELLED: number;
        };
        airlineRevenue: Record<string, number>;
        recentBookings: ({
            bookingFlights: ({
                flight: {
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
                };
            } & {
                id: string;
                bookingId: string;
                flightId: string;
                legType: string;
            })[];
        } & {
            id: string;
            pnrCode: string;
            customerName: string;
            customerPhone: string;
            customerEmail: string;
            status: string;
            totalAmount: number;
            createdAt: Date;
            userId: string | null;
        })[];
    }>;
    listBookings(q: string, status: string, req: any): Promise<({
        bookingFlights: ({
            flight: {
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
            };
        } & {
            id: string;
            bookingId: string;
            flightId: string;
            legType: string;
        })[];
        passengers: {
            id: string;
            bookingId: string;
            title: string;
            fullName: string;
            passengerType: string;
            identityNumber: string | null;
        }[];
    } & {
        id: string;
        pnrCode: string;
        customerName: string;
        customerPhone: string;
        customerEmail: string;
        status: string;
        totalAmount: number;
        createdAt: Date;
        userId: string | null;
    })[]>;
    updateBookingStatus(id: string, dto: {
        status: string;
    }, req: any): Promise<{
        bookingFlights: ({
            flight: {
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
            };
        } & {
            id: string;
            bookingId: string;
            flightId: string;
            legType: string;
        })[];
        passengers: {
            id: string;
            bookingId: string;
            title: string;
            fullName: string;
            passengerType: string;
            identityNumber: string | null;
        }[];
    } & {
        id: string;
        pnrCode: string;
        customerName: string;
        customerPhone: string;
        customerEmail: string;
        status: string;
        totalAmount: number;
        createdAt: Date;
        userId: string | null;
    }>;
    deleteBooking(id: string, req: any): Promise<{
        success: boolean;
    }>;
    listFlights(q: string, page: string | undefined, limit: string | undefined, req: any): Promise<{
        flights: ({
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
        })[];
        total: number;
        page: number;
        limit: number;
    }>;
    createFlight(dto: any, req: any): Promise<{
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
    }>;
    updateFlight(id: string, dto: any, req: any): Promise<{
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
    }>;
    deleteFlight(id: string, req: any): Promise<{
        success: boolean;
    }>;
    listEmailLogs(req: any): Promise<{
        id: string;
        to: string;
        subject: string;
        body: string;
        sentAt: Date;
    }[]>;
    listSupportTickets(status: string, req: any): Promise<({
        replies: {
            id: string;
            createdAt: Date;
            message: string;
            ticketId: string;
            sender: string;
        }[];
    } & {
        id: string;
        status: string;
        createdAt: Date;
        userId: string | null;
        name: string;
        subject: string;
        email: string;
        phone: string;
        message: string;
    })[]>;
    replyToTicket(id: string, dto: {
        message: string;
        resolve?: boolean;
    }, req: any): Promise<{
        reply: {
            id: string;
            createdAt: Date;
            message: string;
            ticketId: string;
            sender: string;
        };
        ticket: {
            id: string;
            status: string;
            createdAt: Date;
            userId: string | null;
            name: string;
            subject: string;
            email: string;
            phone: string;
            message: string;
        };
    }>;
    private verifyAdmin;
}
