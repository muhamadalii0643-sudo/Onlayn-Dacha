import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import { AuthService } from './auth.service';

describe('AuthService (JWT & Edge Cases)', () => {
  let db: DatabaseService;
  let authService: AuthService;

  beforeEach(async () => {
    process.env.NODE_ENV = 'test';
    db = new DatabaseService();
    await db.onModuleInit();
    db.resetForTests();
    authService = new AuthService(db, new JwtService());
  });

  it('registers a new user and strips passwordHash', async () => {
    const res = await authService.register({
      fullName: 'Jasur Alimov',
      email: 'jasur@onlayndacha.uz',
      phone: '+998901230099',
      password: 'Password123!',
    });

    expect(res.user.email).toBe('jasur@onlayndacha.uz');
    expect((res.user as any).passwordHash).toBeUndefined();
    expect(res.accessToken).toBeTruthy();
    expect(res.refreshToken).toBeTruthy();
  });

  it('throws ConflictException on duplicate email (case-insensitive)', async () => {
    await expect(
      authService.register({
        fullName: 'Duplicate User',
        email: 'USER@ONLAYNDACHA.UZ',
        phone: '+998901230099',
        password: 'Password123!',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('throws UnauthorizedException on wrong password', async () => {
    await expect(
      authService.login({
        email: 'user@onlayndacha.uz',
        password: 'WrongPassword!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rotates refresh token and detects token reuse attack', async () => {
    const loginRes = await authService.login({
      email: 'user@onlayndacha.uz',
      password: 'User1234!',
    });

    const refreshed = await authService.refresh(loginRes.refreshToken);
    expect(refreshed.accessToken).toBeTruthy();
    expect(refreshed.refreshToken).not.toBe(loginRes.refreshToken);

    // Reusing already rotated refresh token must fail and revoke active family
    await expect(authService.refresh(loginRes.refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );

    await expect(authService.refresh(refreshed.refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('revokes refresh token on logout', async () => {
    const loginRes = await authService.login({
      email: 'user@onlayndacha.uz',
      password: 'User1234!',
    });

    const logoutRes = await authService.logout(loginRes.refreshToken);
    expect(logoutRes.success).toBe(true);

    await expect(authService.refresh(loginRes.refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
