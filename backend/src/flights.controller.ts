import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Controller('api/v1')
export class FlightsController {
  constructor(private prisma: PrismaService) {}

  @Get('airports')
  async getAirports(@Query('search') search?: string) {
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

  @Get('flights/search')
  async searchFlights(
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('date') date: string, // YYYY-MM-DD
    @Query('cabinClass') cabinClass?: string,
  ) {
    if (!from || !to || !date) {
      throw new HttpException(
        'Missing required parameters: from, to, date',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Parse the start and end of the departure date in UTC
    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);

    if (isNaN(startOfDay.getTime())) {
      throw new HttpException('Invalid date format. Use YYYY-MM-DD', HttpStatus.BAD_REQUEST);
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

      // Map DB field names or adjust pricing for Cabin Class (Business class is 2x base price)
      return flights.map((f: any) => {
        const isBusiness = cabinClass === 'business';
        const priceBase = isBusiness ? f.priceBase * 2 : f.priceBase;
        return {
          id: f.id,
          flightNumber: f.flightNumber,
          airlineName: f.airline.name,
          airlineCode: f.airlineCode,
          logoUrl: f.airline.logoUrl,
          departureTime: f.departureTime.toISOString().substring(11, 16), // HH:MM
          arrivalTime: f.arrivalTime.toISOString().substring(11, 16), // HH:MM
          duration: this.calculateDuration(f.departureTime, f.arrivalTime),
          priceBase,
          priceTax: f.priceTax,
          seatsAvailable: f.seatsAvailable,
          aircraftType: f.aircraftType,
        };
      });
    } catch (e) {
      throw new HttpException(
        'Database query failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private calculateDuration(departure: Date, arrival: Date): string {
    const diffMs = arrival.getTime() - departure.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours}h ${mins}m`;
  }
}
