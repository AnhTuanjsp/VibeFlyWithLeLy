import { Controller, Post, Get, Body, Query, Req, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { verifyJwt } from './jwt.utils';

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
          userId: dto.userId || null,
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

      // Write mock email receipt to EmailLog
      const subject = `[Bay Cùng Lê Ly] Đơn đặt vé ${booking.pnrCode} đang chờ thanh toán`;
      const body = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
          <div style="background: #1e3a8a; padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em;">✈️ BAY CÙNG LÊ LY</h1>
            <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 14px;">Mã đặt vé (PNR): <strong style="color: #f97316; font-size: 18px; letter-spacing: 0.05em;">${booking.pnrCode}</strong></p>
          </div>
          <div style="padding: 24px; background: white; color: #1e293b; line-height: 1.6;">
            <h2 style="color: #1e3a8a; margin-top: 0; font-size: 20px; font-weight: 700; border-bottom: 2px solid #eff6ff; padding-bottom: 8px;">ĐẶT VÉ THÀNH CÔNG - CHỜ THANH TOÁN</h2>
            <p>Chào quý khách <strong>${booking.customerName}</strong>,</p>
            <p>Yêu cầu giữ chỗ của quý khách đã được tiếp nhận thành công. Dưới đây là thông tin thanh toán chi tiết:</p>
            
            <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 16px; margin: 18px 0;">
              <p style="margin: 0 0 8px 0;"><strong>Tổng số tiền cần thanh toán:</strong> <span style="color: #f97316; font-size: 18px; font-weight: 700;">${booking.totalAmount.toLocaleString('vi-VN')} VND</span></p>
              <p style="margin: 0;"><strong>Nội dung chuyển khoản:</strong> Chuyển tiền đặt vé máy bay <strong>${booking.pnrCode}</strong></p>
            </div>
            
            <p>Vui lòng hoàn tất quét mã QR thanh toán giả lập trên giao diện thanh toán trong vòng <strong>15 phút</strong> để kích hoạt trạng thái Đã xác nhận và tiến hành xuất vé máy bay chính thức.</p>
          </div>
          <div style="background: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
            Mọi thông tin hỗ trợ vui lòng gọi điện Hotline: 1900 1234.
          </div>
        </div>
      `;

      await this.prisma.emailLog.create({
        data: {
          to: booking.customerEmail,
          subject,
          body,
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

  @Get('bookings/my-bookings')
  async getMyBookings(@Req() req: any) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }
    const token = authHeader.split(' ')[1];
    const payload = verifyJwt(token);
    if (!payload || !payload.id) {
      throw new HttpException('Invalid session or session expired', HttpStatus.UNAUTHORIZED);
    }

    try {
      const user = await this.prisma.user.findUnique({
        where: { id: payload.id }
      });
      if (!user) {
        throw new HttpException('User not found', HttpStatus.UNAUTHORIZED);
      }

      // Query bookings that match user's ID OR email
      const bookings = await this.prisma.booking.findMany({
        where: {
          OR: [
            { userId: user.id },
            { customerEmail: user.email },
          ],
        },
        orderBy: { createdAt: 'desc' },
        include: {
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
          },
          passengers: true
        }
      });

      return bookings.map(b => {
        const outboundBookingFlight = b.bookingFlights.find((bf: any) => bf.legType === 'OUTBOUND');
        const inboundBookingFlight = b.bookingFlights.find((bf: any) => bf.legType === 'INBOUND');
        return {
          id: b.id,
          pnrCode: b.pnrCode,
          customerName: b.customerName,
          customerPhone: b.customerPhone,
          customerEmail: b.customerEmail,
          status: b.status,
          totalAmount: b.totalAmount,
          createdAt: b.createdAt,
          outboundFlight: outboundBookingFlight ? outboundBookingFlight.flight : null,
          inboundFlight: inboundBookingFlight ? inboundBookingFlight.flight : null,
          passengers: b.passengers,
        };
      });
    } catch (e) {
      if (e instanceof HttpException) throw e;
      throw new HttpException('Failed to retrieve bookings: ' + e.message, HttpStatus.INTERNAL_SERVER_ERROR);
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

