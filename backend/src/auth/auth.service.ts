import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'node:crypto';
import { hashPassword, verifyPassword } from '../common/crypto/password.util';
import { DatabaseService } from '../database/database.service';
import { UserEntity } from '../database/database.types';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const state = this.db.getState();
    const normalizedEmail = dto.email.trim().toLowerCase();

    const existing = state.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail,
    );
    if (existing) {
      throw new ConflictException('Ushbu email bilan foydalanuvchi allaqachon mavjud');
    }

    const user: UserEntity = {
      id: `usr-${randomUUID().slice(0, 8)}`,
      fullName: dto.fullName.trim(),
      email: normalizedEmail,
      phone: dto.phone.trim(),
      passwordHash: hashPassword(dto.password),
      role: dto.role ?? 'USER',
      createdAt: new Date().toISOString(),
    };

    state.users.push(user);
    const tokens = await this.issueTokenPair(user);
    await this.db.persist();

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const state = this.db.getState();
    const normalizedEmail = dto.email.trim().toLowerCase();

    const user = state.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail,
    );
    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Email yoki parol notoʻgʻri');
    }

    const tokens = await this.issueTokenPair(user);
    await this.db.persist();

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    let payload: any;
    const refreshSecret =
      process.env.JWT_REFRESH_SECRET || 'dev-onlayndacha-refresh-secret-32chars';

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Refresh token yaroqsiz yoki muddati tugagan');
    }

    if (payload.type !== 'refresh' || !payload.jti) {
      throw new UnauthorizedException('Refresh token formati notoʻgʻri');
    }

    const state = this.db.getState();
    const tokenHash = this.hashToken(refreshToken);
    const stored = state.refreshTokens.find((t) => t.tokenHash === tokenHash);

    if (!stored) {
      throw new UnauthorizedException('Refresh token topilmadi');
    }

    if (stored.revoked) {
      // Token reuse detected: revoke all refresh tokens for this user
      for (const item of state.refreshTokens) {
        if (item.userId === stored.userId) {
          item.revoked = true;
        }
      }
      await this.db.persist();
      throw new UnauthorizedException(
        'Refresh token qayta ishlatilgani aniqlandi. Qaytadan tizimga kiring.',
      );
    }

    if (new Date(stored.expiresAt).getTime() <= Date.now()) {
      stored.revoked = true;
      await this.db.persist();
      throw new UnauthorizedException('Refresh token muddati tugagan');
    }

    const user = state.users.find((u) => u.id === stored.userId);
    if (!user) {
      throw new UnauthorizedException('Foydalanuvchi topilmadi');
    }

    // Rotate refresh token
    stored.revoked = true;
    const tokens = await this.issueTokenPair(user);
    await this.db.persist();

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async logout(refreshToken: string) {
    const state = this.db.getState();
    const tokenHash = this.hashToken(refreshToken);
    const stored = state.refreshTokens.find((t) => t.tokenHash === tokenHash);
    if (stored) {
      stored.revoked = true;
      await this.db.persist();
    }
    return { success: true, message: 'Tizimdan muvaffaqiyatli chiqildi' };
  }

  getProfile(userId: string) {
    const user = this.db.getState().users.find((u) => u.id === userId);
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }
    return this.sanitizeUser(user);
  }

  private async issueTokenPair(user: UserEntity) {
    const accessSecret =
      process.env.JWT_ACCESS_SECRET || 'dev-onlayndacha-access-secret-32chars';
    const refreshSecret =
      process.env.JWT_REFRESH_SECRET || 'dev-onlayndacha-refresh-secret-32chars';

    const accessExpiresIn = (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as any;
    const refreshExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any;

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        type: 'access',
      },
      { secret: accessSecret, expiresIn: accessExpiresIn },
    );

    const jti = randomUUID();
    const refreshToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        jti,
        type: 'refresh',
      },
      { secret: refreshSecret, expiresIn: refreshExpiresIn },
    );

    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    this.db.getState().refreshTokens.push({
      id: jti,
      userId: user.id,
      tokenHash: this.hashToken(refreshToken),
      expiresAt: new Date(Date.now() + sevenDaysMs).toISOString(),
      revoked: false,
      createdAt: new Date().toISOString(),
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: accessExpiresIn,
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private sanitizeUser(user: UserEntity) {
    const { passwordHash, ...safe } = user;
    void passwordHash;
    return safe;
  }
}
