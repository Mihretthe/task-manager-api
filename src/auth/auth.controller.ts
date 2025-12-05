import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  // register - uses service hashing
  @Post('register')
  async register(@Body() body: { email: string; password: string }) {
    const { email, password } = body;
    if (!email || !password) throw new BadRequestException('email and password required');
    const existing = await this.usersService.findByEmail(email);
    if (existing) throw new BadRequestException('email already in use');
    return this.authService.register(email, password);
  }

  // login
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await this.authService.validateUser(dto.email, dto.password);
    if (!user) throw new BadRequestException('invalid credentials');
    return this.authService.login(user);
  }
}
