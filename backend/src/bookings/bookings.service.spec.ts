import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { DatabaseService } from '../database/database.service';
import { BookingsService } from './bookings.service';

function futureIso(daysFromNow: number): string {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

describe('BookingsService (Edge Cases & Conflict Detection)', () => {
  let db: DatabaseService;
  let bookingsService: BookingsService;

  const guestUser: AuthenticatedUser = {
    sub: 'usr-guest-001',
    email: 'user@onlayndacha.uz',
    role: 'USER',
  };

  const ownerUser: AuthenticatedUser = {
    sub: 'usr-owner-001',
    email: 'owner@onlayndacha.uz',
    role: 'OWNER',
  };

  beforeEach(async () => {
    process.env.NODE_ENV = 'test';
    db = new DatabaseService();
    await db.onModuleInit();
    db.resetForTests();
    bookingsService = new BookingsService(db);
  });

  it('creates booking and calculates multi-night total price', async () => {
    const checkIn = futureIso(10);
    const checkOut = futureIso(12);

    const booking = await bookingsService.create(
      {
        dachaId: 'dch-001',
        checkIn,
        checkOut,
        guests: 6,
      },
      guestUser,
    );

    expect(booking.nights).toBe(2);
    expect(booking.status).toBe('PENDING');
    expect(booking.totalPrice).toBeGreaterThanOrEqual(5600000);
  });

  it('rejects booking in the past', async () => {
    await expect(
      bookingsService.create(
        {
          dachaId: 'dch-001',
          checkIn: '2020-01-10',
          checkOut: '2020-01-12',
          guests: 2,
        },
        guestUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects checkOut before or equal to checkIn', async () => {
    const day = futureIso(15);
    await expect(
      bookingsService.create(
        {
          dachaId: 'dch-001',
          checkIn: day,
          checkOut: day,
          guests: 2,
        },
        guestUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects invalid calendar date like Feb 30', async () => {
    await expect(
      bookingsService.create(
        {
          dachaId: 'dch-001',
          checkIn: '2027-02-30',
          checkOut: '2027-03-02',
          guests: 2,
        },
        guestUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects guests exceeding dacha maxGuests', async () => {
    await expect(
      bookingsService.create(
        {
          dachaId: 'dch-001',
          checkIn: futureIso(5),
          checkOut: futureIso(7),
          guests: 99,
        },
        guestUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents owner from booking their own dacha', async () => {
    await expect(
      bookingsService.create(
        {
          dachaId: 'dch-001',
          checkIn: futureIso(5),
          checkOut: futureIso(7),
          guests: 4,
        },
        ownerUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws ConflictException on overlapping booking dates but allows adjacent checkout=checkin', async () => {
    const checkIn = futureIso(20);
    const checkOut = futureIso(23);

    await bookingsService.create(
      { dachaId: 'dch-001', checkIn, checkOut, guests: 4 },
      guestUser,
    );

    // Overlapping range
    await expect(
      bookingsService.create(
        {
          dachaId: 'dch-001',
          checkIn: futureIso(21),
          checkOut: futureIso(24),
          guests: 4,
        },
        guestUser,
      ),
    ).rejects.toThrow(ConflictException);

    // Adjacent checkout === next checkIn must succeed
    const adjacent = await bookingsService.create(
      {
        dachaId: 'dch-001',
        checkIn: checkOut,
        checkOut: futureIso(25),
        guests: 4,
      },
      guestUser,
    );
    expect(adjacent.id).toBeTruthy();
  });

  it('enforces RBAC on booking confirmation and prevents modifying canceled booking', async () => {
    const created = await bookingsService.create(
      {
        dachaId: 'dch-001',
        checkIn: futureIso(30),
        checkOut: futureIso(32),
        guests: 3,
      },
      guestUser,
    );

    await expect(
      bookingsService.updateStatus(
        created.id,
        { status: 'CONFIRMED' },
        guestUser,
      ),
    ).rejects.toThrow(ForbiddenException);

    const canceled = await bookingsService.updateStatus(
      created.id,
      { status: 'CANCELED' },
      guestUser,
    );
    expect(canceled.status).toBe('CANCELED');

    await expect(
      bookingsService.updateStatus(
        created.id,
        { status: 'CONFIRMED' },
        ownerUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
