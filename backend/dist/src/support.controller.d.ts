import { PrismaService } from './prisma.service';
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
export declare class SupportController {
    private prisma;
    constructor(prisma: PrismaService);
    createTicket(dto: CreateTicketDto, req: any): Promise<{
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
    }>;
    getTicketDetails(id: string): Promise<{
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
    }>;
    addReply(id: string, dto: ReplyDto): Promise<{
        id: string;
        createdAt: Date;
        message: string;
        ticketId: string;
        sender: string;
    }>;
}
export {};
