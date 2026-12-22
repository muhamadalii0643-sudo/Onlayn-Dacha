import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';

@ApiTags('Bookings')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Yangi dacha bron qilish' })
  @ApiResponse({ status: 201, description: 'Bron muvaffaqiyatli yaratildi' })
  @ApiResponse({ status: 400, description: 'Sana yoki mehmonlar soni xato' })
  @ApiResponse({ status: 409, description: 'Tanlangan sanalar allaqachon band' })
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: AuthenticatedUser) {
    return this.bookingsService.create(dto, user);
  }

  @Get('my')
  @ApiOperation({ summary: 'Mening bronlarim roʻyxati' })
  findMy(@CurrentUser() user: AuthenticatedUser) {
    return this.bookingsService.findMyBookings(user);
  }

  @Get('incoming')
  @UseGuards(RolesGuard)
  @Roles('OWNER', 'ADMIN')
  @ApiOperation({ summary: 'Dacha egasi uchun kiruvchi bronlar' })
  findIncoming(@CurrentUser() user: AuthenticatedUser) {
    return this.bookingsService.findOwnerBookings(user);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Bron holatini yangilash (tasdiqlash / bekor qilish)' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.bookingsService.updateStatus(id, dto, user);
  }
}
