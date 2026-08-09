import { Controller, Post, Get, Body, Req, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { hashPassword, verifyPassword } from './hash.utils';
import { signJwt, verifyJwt } from './jwt.utils';

interface RegisterDto {
  email: string;
  password?: string;
  name: string;
}

interface LoginDto {
  email: string;
  password?: string;
}

interface GoogleLoginDto {
  email: string;
  name: string;
}

@Controller('api/v1/auth')
export class AuthController {
  constructor(private prisma: PrismaService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    if (!dto.email || !dto.name) {
      throw new HttpException('Missing required registration details', HttpStatus.BAD_REQUEST);
    }

    const cleanEmail = dto.email.trim().toLowerCase();
    
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existingUser) {
      throw new HttpException('Email already registered', HttpStatus.CONFLICT);
    }

    // Hash password if provided
    let passwordHash: string | null = null;
    if (dto.password) {
      passwordHash = hashPassword(dto.password);
    }

    try {
      const user = await this.prisma.user.create({
        data: {
          email: cleanEmail,
          password: passwordHash,
          name: dto.name,
          role: 'CUSTOMER', // Default role
        },
      });

      const token = signJwt({ id: user.id, email: user.email, role: user.role });

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    } catch (e) {
      throw new HttpException('Failed to register user: ' + e.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    if (!dto.email || !dto.password) {
      throw new HttpException('Missing email or password', HttpStatus.BAD_REQUEST);
    }

    const cleanEmail = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user || !user.password) {
      throw new HttpException('Invalid email or password', HttpStatus.UNAUTHORIZED);
    }

    const isPasswordValid = verifyPassword(dto.password, user.password);
    if (!isPasswordValid) {
      throw new HttpException('Invalid email or password', HttpStatus.UNAUTHORIZED);
    }

    const token = signJwt({ id: user.id, email: user.email, role: user.role });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  @Post('google-login')
  async googleLogin(@Body() dto: GoogleLoginDto) {
    if (!dto.email || !dto.name) {
      throw new HttpException('Missing email or name from Google identity provider', HttpStatus.BAD_REQUEST);
    }

    const cleanEmail = dto.email.trim().toLowerCase();

    try {
      // Find or create the user in database
      let user = await this.prisma.user.findUnique({
        where: { email: cleanEmail },
      });

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            email: cleanEmail,
            name: dto.name,
            role: 'CUSTOMER',
            password: null, // Logged in via Google OAuth
          },
        });
      }

      const token = signJwt({ id: user.id, email: user.email, role: user.role });

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    } catch (e) {
      throw new HttpException('OAuth verification failed: ' + e.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('profile')
  async getProfile(@Req() req: any) {
    const user = await this.getAuthenticatedUser(req);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  private async getAuthenticatedUser(req: any) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }
    const token = authHeader.split(' ')[1];
    const payload = verifyJwt(token);
    if (!payload || !payload.id) {
      throw new HttpException('Invalid session or session expired', HttpStatus.UNAUTHORIZED);
    }
    const user = await this.prisma.user.findUnique({
      where: { id: payload.id },
    });
    if (!user) {
      throw new HttpException('User not found', HttpStatus.UNAUTHORIZED);
    }
    return user;
  }
}
