import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { SeedService } from './seed.service';
import { FlightsController } from './flights.controller';
import { BookingsController } from './bookings.controller';
import { AuthController } from './auth.controller';
import { AdminController } from './admin.controller';
import { SupportController } from './support.controller';

@Module({
  imports: [],
  controllers: [
    AppController,
    FlightsController,
    BookingsController,
    AuthController,
    AdminController,
    SupportController,
  ],
  providers: [AppService, PrismaService, SeedService],
})
export class AppModule {}

