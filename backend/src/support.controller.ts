import { Controller, Post, Get, Body, Param, Req, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { verifyJwt } from './jwt.utils';

interface CreateTicketDto {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

interface ReplyDto {
  message: string;
}

@Controller('api/v1/support')
export class SupportController {
  constructor(private prisma: PrismaService) {}

  @Post('tickets')
  async createTicket(@Body() dto: CreateTicketDto, @Req() req: any) {
    if (!dto.name || !dto.email || !dto.phone || !dto.subject || !dto.message) {
      throw new HttpException('Missing required support ticket fields', HttpStatus.BAD_REQUEST);
    }

    // Try to get userId if user is logged in (optional auth)
    let userId: string | null = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const payload = verifyJwt(token);
      if (payload && payload.id) {
        userId = payload.id;
      }
    }

    try {
      const ticket = await this.prisma.supportTicket.create({
        data: {
          name: dto.name,
          email: dto.email.trim().toLowerCase(),
          phone: dto.phone.trim(),
          subject: dto.subject,
          message: dto.message,
          status: 'OPEN',
          userId,
          replies: {
            create: {
              sender: 'USER',
              message: dto.message,
            },
          },
        },
        include: {
          replies: true,
        },
      });

      return ticket;
    } catch (e) {
      throw new HttpException('Failed to create ticket: ' + e.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('tickets/:id')
  async getTicketDetails(@Param('id') id: string) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      include: {
        replies: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!ticket) {
      throw new HttpException('Ticket not found', HttpStatus.NOT_FOUND);
    }

    return ticket;
  }

  @Post('tickets/:id/reply')
  async addReply(
    @Param('id') id: string,
    @Body() dto: ReplyDto,
  ) {
    if (!dto.message) {
      throw new HttpException('Message cannot be empty', HttpStatus.BAD_REQUEST);
    }

    // Verify ticket exists
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
    });
    if (!ticket) {
      throw new HttpException('Ticket not found', HttpStatus.NOT_FOUND);
    }

    try {
      const reply = await this.prisma.ticketReply.create({
        data: {
          ticketId: id,
          sender: 'USER',
          message: dto.message,
        },
      });

      // Re-open ticket if it was resolved
      if (ticket.status === 'RESOLVED') {
        await this.prisma.supportTicket.update({
          where: { id },
          data: { status: 'IN_PROGRESS' },
        });
      }

      return reply;
    } catch (e) {
      throw new HttpException('Failed to send reply: ' + e.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
