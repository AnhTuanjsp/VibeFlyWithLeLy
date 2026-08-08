import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { SeedService } from './seed.service';
import { FlightsController } from './flights.controller';
import { BookingsController } from './bookings.controller';

@Module({
  imports: [],
  controllers: [AppController, FlightsController, BookingsController],
  providers: [AppService, PrismaService, SeedService],
})
export class AppModule {}
