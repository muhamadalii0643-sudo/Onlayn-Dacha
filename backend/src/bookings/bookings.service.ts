import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { DatabaseService } from '../database/database.service';
import { BookingEntity, DachaEntity } from '../database/database.types';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

@Injectable()
export class BookingsService {
  constructor(private readonly db: DatabaseService) {}

  async create(dto: CreateBookingDto, user: AuthenticatedUser) {
    const state = this.db.getState();
    const dacha = state.dachas.find((d) => d.id === dto.dachaId && d.isActive);
    if (!dacha) {
      throw new NotFoundException('Tanlangan dacha topilmadi');
    }

    if (dacha.ownerId === user.sub) {
      throw new BadRequestException('Dacha egasi oʻz dachasini bron qila olmaydi');
    }

    const checkInDate = this.parseIsoDateStrict(dto.checkIn, 'checkIn');
    const checkOutDate = this.parseIsoDateStrict(dto.checkOut, 'checkOut');

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayDate = this.parseIsoDateStrict(todayStr, 'today');
    if (checkInDate.getTime() < todayDate.getTime()) {
      throw new BadRequestException('Oʻtgan sanaga bron qilish mumkin emas');
    }

    if (checkOutDate.getTime() <= checkInDate.getTime()) {
      throw new BadRequestException(
        'Chiqish sanasi kirish sanasidan kamida 1 kun keyin boʻlishi kerak',
      );
    }

    const nights = Math.round(
      (checkOutDate.getTime() - checkInDate.getTime()) / MS_PER_DAY,
    );
    if (nights > 60) {
      throw new BadRequestException('Bir martalik bron 60 kundan oshmasligi kerak');
    }

    if (dto.guests > dacha.maxGuests) {
      throw new BadRequestException(
        `Mehmonlar soni maksimal sigʻimdan (${dacha.maxGuests} kishi) oshib ketdi`,
      );
    }

    // Check overlapping active bookings
    const conflict = state.bookings.find(
      (b) =>
        b.dachaId === dacha.id &&
        (b.status === 'PENDING' || b.status === 'CONFIRMED') &&
        dto.checkIn < b.checkOut &&
        dto.checkOut > b.checkIn,
    );

    if (conflict) {
      throw new ConflictException(
        `Tanlangan sanalar (${conflict.checkIn} — ${conflict.checkOut}) allaqachon band qilingan`,
      );
    }

    const totalPrice = this.calculatePrice(dacha, checkInDate, nights);
    const now = new Date().toISOString();

    const booking: BookingEntity = {
      id: `bkg-${randomUUID().slice(0, 8)}`,
      dachaId: dacha.id,
      userId: user.sub,
      checkIn: dto.checkIn,
      checkOut: dto.checkOut,
      guests: dto.guests,
      nights,
      totalPrice,
      status: 'PENDING',
      specialRequests: dto.specialRequests?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    state.bookings.unshift(booking);
    await this.db.persist();
    return this.enrichBooking(booking);
  }

  findMyBookings(user: AuthenticatedUser) {
    const state = this.db.getState();
    return state.bookings
      .filter((b) => b.userId === user.sub)
      .map((b) => this.enrichBooking(b));
  }

  findOwnerBookings(user: AuthenticatedUser) {
    const state = this.db.getState();
    if (user.role === 'ADMIN') {
      return state.bookings.map((b) => this.enrichBooking(b));
    }
    const ownedDachaIds = new Set(
      state.dachas.filter((d) => d.ownerId === user.sub).map((d) => d.id),
    );
    return state.bookings
      .filter((b) => ownedDachaIds.has(b.dachaId))
      .map((b) => this.enrichBooking(b));
  }

  async updateStatus(
    id: string,
    dto: UpdateBookingStatusDto,
    user: AuthenticatedUser,
  ) {
    const state = this.db.getState();
    const booking = state.bookings.find((b) => b.id === id);
    if (!booking) {
      throw new NotFoundException('Bron topilmadi');
    }

    const dacha = state.dachas.find((d) => d.id === booking.dachaId);
    const isOwner = dacha?.ownerId === user.sub;
    const isGuest = booking.userId === user.sub;
    const isAdmin = user.role === 'ADMIN';

    if (!isOwner && !isGuest && !isAdmin) {
      throw new ForbiddenException('Ushbu bronni oʻzgartirishga ruxsatingiz yoʻq');
    }

    if (booking.status === 'CANCELED' || booking.status === 'COMPLETED') {
      throw new BadRequestException(
        `Allaqachon ${booking.status} holatidagi bronni oʻzgartirib boʻlmaydi`,
      );
    }

    if (dto.status === 'CONFIRMED' || dto.status === 'COMPLETED') {
      if (!isOwner && !isAdmin) {
        throw new ForbiddenException(
          'Bronni faqat dacha egasi yoki admin tasdiqlashi mumkin',
        );
      }
      if (dto.status === 'COMPLETED' && booking.status !== 'CONFIRMED') {
        throw new BadRequestException(
          'Faqat tasdiqlangan (CONFIRMED) bronni yakunlash mumkin',
        );
      }
    }

    booking.status = dto.status;
    booking.updatedAt = new Date().toISOString();
    await this.db.persist();
    return this.enrichBooking(booking);
  }

  calculatePrice(dacha: DachaEntity, startDate: Date, nights: number): number {
    let total = 0;
    for (let i = 0; i < nights; i += 1) {
      const current = new Date(startDate.getTime() + i * MS_PER_DAY);
      const dayOfWeek = current.getUTCDay(); // 5 = Friday, 6 = Saturday
      const isWeekend = dayOfWeek === 5 || dayOfWeek === 6;
      total += isWeekend ? dacha.weekendPricePerNight : dacha.pricePerNight;
    }
    return total;
  }

  private parseIsoDateStrict(dateStr: string, field: string): Date {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!match) {
      throw new BadRequestException(`${field} sanasi notoʻgʻri formatda`);
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      throw new BadRequestException(`${field} haqiqiy kalendar sanasi emas`);
    }
    return date;
  }

  private enrichBooking(booking: BookingEntity) {
    const state = this.db.getState();
    const dacha = state.dachas.find((d) => d.id === booking.dachaId);
    const guest = state.users.find((u) => u.id === booking.userId);
    return {
      ...booking,
      dacha: dacha
        ? {
            id: dacha.id,
            slug: dacha.slug,
            title: dacha.title,
            district: dacha.district,
            image: dacha.images[0] ?? null,
          }
        : null,
      guest: guest
        ? {
            id: guest.id,
            fullName: guest.fullName,
            phone: guest.phone,
            email: guest.email,
          }
        : null,
    };
  }
}
