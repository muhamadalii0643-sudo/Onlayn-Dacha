import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AuthenticatedUser, CurrentUser } from './decorators/current-user.decorator';
import { LoginDto, RefreshTokenDto, RegisterDto } from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Yangi foydalanuvchi yoki dacha egasini roʻyxatdan oʻtkazish' })
  @ApiResponse({ status: 201, description: 'Roʻyxatdan oʻtish muvaffaqiyatli' })
  @ApiResponse({ status: 409, description: 'Email allaqachon roʻyxatdan oʻtgan' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'JWT token orqali tizimga kirish' })
  @ApiResponse({ status: 200, description: 'Access va refresh tokenlar qaytarildi' })
  @ApiResponse({ status: 401, description: 'Email yoki parol notoʻgʻri' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh token orqali yangi JWT juftligini olish (rotation)' })
  @ApiResponse({ status: 200, description: 'Tokenlar yangilandi' })
  @ApiResponse({ status: 401, description: 'Refresh token yaroqsiz yoki qayta ishlatilgan' })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh tokenni bekor qilib tizimdan chiqish' })
  @ApiResponse({ status: 200, description: 'Chiqish muvaffaqiyatli' })
  logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Joriy avtorizatsiyadan oʻtgan foydalanuvchi profili' })
  @ApiResponse({ status: 200, description: 'Foydalanuvchi profili' })
  @ApiResponse({ status: 401, description: 'Avtorizatsiya talab qilinadi' })
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getProfile(user.sub);
  }
}
