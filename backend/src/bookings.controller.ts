import { Controller, Post, Get, Body, Query, HttpException, HttpStatus } from '@nestjs/common';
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
}

@Controller('api/v1')
export class BookingsController {
  constructor(private prisma: PrismaService) {}

  @Post('bookings')
  async createBooking(@Body() dto: CreateBookingDto) {
    if (!dto.outboundFlightId || !dto.contactName || !dto.contactPhone || !dto.contactEmail || !dto.passengers || dto.passengers.length === 0) {
      throw new HttpException('Missing required booking parameters', HttpStatus.BAD_REQUEST);
    }

    try {
      // Validate outbound flight exists
      const outboundFlight = await this.prisma.flight.findUnique({
        where: { id: dto.outboundFlightId },
      });
      if (!outboundFlight) {
        throw new HttpException('Outbound flight not found', HttpStatus.NOT_FOUND);
      }

      // Validate inbound flight exists if provided
      if (dto.inboundFlightId) {
        const inboundFlight = await this.prisma.flight.findUnique({
          where: { id: dto.inboundFlightId },
        });
        if (!inboundFlight) {
          throw new HttpException('Inbound flight not found', HttpStatus.NOT_FOUND);
        }
      }

      // Generate unique PNR code
      const pnrCode = await this.generateUniquePnr();

      // Create booking, passengers, and booking flights transactions
      const booking = await this.prisma.booking.create({
        data: {
          pnrCode,
          customerName: dto.contactName,
          customerPhone: dto.contactPhone,
          customerEmail: dto.contactEmail,
          status: 'PENDING', // Initial state: Pending payment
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

    } catch (e) {
      if (e instanceof HttpException) throw e;
      throw new HttpException('Failed to create booking: ' + e.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('bookings/lookup')
  async lookupBooking(
    @Query('pnr') pnr: string,
    @Query('contact') contact: string,
  ) {
    if (!pnr || !contact) {
      throw new HttpException('Missing required parameters: pnr, contact', HttpStatus.BAD_REQUEST);
    }

    const uppercasePnr = pnr.trim().toUpperCase();
    const cleanContact = contact.trim();

    try {
      // Find booking by PNR and check if contact matches customer email OR phone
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
        throw new HttpException('Booking not found', HttpStatus.NOT_FOUND);
      }

      // Map relational structures to clean response object
      const outboundBookingFlight = booking.bookingFlights.find((bf: any) => bf.legType === 'OUTBOUND');
      const inboundBookingFlight = booking.bookingFlights.find((bf: any) => bf.legType === 'INBOUND');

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

    } catch (e) {
      if (e instanceof HttpException) throw e;
      throw new HttpException('Error looking up booking: ' + e.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  private async generateUniquePnr(): Promise<string> {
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
}
