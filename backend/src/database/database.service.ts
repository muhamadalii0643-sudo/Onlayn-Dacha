import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Pool } from 'pg';
import {
  BookingEntity,
  DachaEntity,
  DatabaseState,
  RefreshTokenEntity,
  ReviewEntity,
  UserEntity,
} from './database.types';
import { createSeedData } from './seed.data';

interface SqliteStatement {
  run: (...params: any[]) => any;
  all: (...params: any[]) => any[];
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
  close: () => void;
}

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private state: DatabaseState = createSeedData();
  private pool: Pool | null = null;
  private sqlite: SqliteDatabase | null = null;
  private mode: 'sqlite-memory' | 'sqlite' | 'postgres' = 'sqlite-memory';
  private readonly sqliteFilePath = join(process.cwd(), 'data', 'onlayndacha.db');

  async onModuleInit() {
    const databaseUrl = process.env.DATABASE_URL?.trim();
    const isTest = process.env.NODE_ENV === 'test';

    if (databaseUrl && !isTest) {
      try {
        this.pool = new Pool({
          connectionString: databaseUrl,
          ssl: databaseUrl.includes('localhost')
            ? false
            : { rejectUnauthorized: false },
        });
        await this.ensurePostgresSchema();
        const loaded = await this.loadFromPostgres();
        if (loaded) {
          this.state = loaded;
        } else {
          this.state = createSeedData();
          await this.syncToPostgres();
        }
        this.mode = 'postgres';
        this.logger.log('Connected to PostgreSQL relational SQL database');
        return;
      } catch (err) {
        this.logger.warn(
          `PostgreSQL unavailable (${(err as Error).message}), falling back to SQLite SQL database`,
        );
        this.pool = null;
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { DatabaseSync } = require('node:sqlite') as {
      DatabaseSync: new (path: string) => SqliteDatabase;
    };

    if (isTest) {
      this.sqlite = new DatabaseSync(':memory:');
      this.mode = 'sqlite-memory';
      this.ensureSqliteSchema();
      this.state = createSeedData();
      this.syncToSqlite();
      return;
    }

    const dir = dirname(this.sqliteFilePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    this.sqlite = new DatabaseSync(this.sqliteFilePath);
    this.mode = 'sqlite';
    this.ensureSqliteSchema();

    const existingUsers = this.sqlite
      .prepare('SELECT COUNT(*) as cnt FROM users')
      .all() as Array<{ cnt: number }>;

    if ((existingUsers[0]?.cnt ?? 0) > 0) {
      this.state = this.loadFromSqlite();
      this.logger.log(`Loaded SQLite SQL database from ${this.sqliteFilePath}`);
    } else {
      this.state = createSeedData();
      this.syncToSqlite();
      this.logger.log(`Initialized seeded SQLite SQL database at ${this.sqliteFilePath}`);
    }
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end();
    }
    if (this.sqlite) {
      this.sqlite.close();
    }
  }

  getMode(): 'sqlite-memory' | 'sqlite' | 'postgres' {
    return this.mode;
  }

  getDatabaseFilePath(): string | null {
    return this.mode === 'sqlite' ? this.sqliteFilePath : null;
  }

  getState(): DatabaseState {
    return this.state;
  }

  resetForTests(): void {
    this.state = createSeedData();
    if (this.sqlite) {
      this.syncToSqlite();
    }
  }

  async persist(): Promise<void> {
    if (this.mode === 'postgres' && this.pool) {
      await this.syncToPostgres();
    } else if (this.sqlite) {
      this.syncToSqlite();
    }
  }

  private getSchemaSql(): string {
    const schemaPath = join(process.cwd(), 'database', 'schema.sql');
    if (existsSync(schemaPath)) {
      return readFileSync(schemaPath, 'utf-8');
    }
    return `
      CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, full_name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, phone TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'USER', created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS refresh_tokens (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, token_hash TEXT NOT NULL, expires_at TEXT NOT NULL, revoked INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS dachas (id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, region TEXT NOT NULL, district TEXT NOT NULL, address TEXT NOT NULL, description TEXT NOT NULL, price_per_night INTEGER NOT NULL, weekend_price_per_night INTEGER NOT NULL, max_guests INTEGER NOT NULL, bedrooms INTEGER NOT NULL, bathrooms INTEGER NOT NULL, area_sqm INTEGER NOT NULL, amenities TEXT NOT NULL, images TEXT NOT NULL, latitude REAL NOT NULL, longitude REAL NOT NULL, rating REAL NOT NULL DEFAULT 5.0, reviews_count INTEGER NOT NULL DEFAULT 0, is_featured INTEGER NOT NULL DEFAULT 0, is_active INTEGER NOT NULL DEFAULT 1, owner_id TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, dacha_id TEXT NOT NULL, user_id TEXT NOT NULL, check_in TEXT NOT NULL, check_out TEXT NOT NULL, guests INTEGER NOT NULL, nights INTEGER NOT NULL, total_price INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'PENDING', special_requests TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, dacha_id TEXT NOT NULL, user_id TEXT NOT NULL, user_name TEXT NOT NULL, rating INTEGER NOT NULL, comment TEXT NOT NULL, created_at TEXT NOT NULL);
    `;
  }

  private ensureSqliteSchema(): void {
    if (!this.sqlite) return;
    this.sqlite.exec('PRAGMA foreign_keys = ON;');
    this.sqlite.exec(this.getSchemaSql());
  }

  private loadFromSqlite(): DatabaseState {
    if (!this.sqlite) return createSeedData();

    const users = (
      this.sqlite.prepare('SELECT * FROM users').all() as Array<Record<string, any>>
    ).map(
      (r): UserEntity => ({
        id: r.id,
        fullName: r.full_name,
        email: r.email,
        phone: r.phone,
        passwordHash: r.password_hash,
        role: r.role,
        createdAt: r.created_at,
      }),
    );

    const refreshTokens = (
      this.sqlite.prepare('SELECT * FROM refresh_tokens').all() as Array<Record<string, any>>
    ).map(
      (r): RefreshTokenEntity => ({
        id: r.id,
        userId: r.user_id,
        tokenHash: r.token_hash,
        expiresAt: r.expires_at,
        revoked: Boolean(r.revoked),
        createdAt: r.created_at,
      }),
    );

    const dachas = (
      this.sqlite.prepare('SELECT * FROM dachas').all() as Array<Record<string, any>>
    ).map(
      (r): DachaEntity => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        region: r.region,
        district: r.district,
        address: r.address,
        description: r.description,
        pricePerNight: Number(r.price_per_night),
        weekendPricePerNight: Number(r.weekend_price_per_night),
        maxGuests: Number(r.max_guests),
        bedrooms: Number(r.bedrooms),
        bathrooms: Number(r.bathrooms),
        areaSqm: Number(r.area_sqm),
        amenities: JSON.parse(r.amenities),
        images: JSON.parse(r.images),
        latitude: Number(r.latitude),
        longitude: Number(r.longitude),
        rating: Number(r.rating),
        reviewsCount: Number(r.reviews_count),
        isFeatured: Boolean(r.is_featured),
        isActive: Boolean(r.is_active),
        ownerId: r.owner_id,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }),
    );

    const bookings = (
      this.sqlite.prepare('SELECT * FROM bookings').all() as Array<Record<string, any>>
    ).map(
      (r): BookingEntity => ({
        id: r.id,
        dachaId: r.dacha_id,
        userId: r.user_id,
        checkIn: r.check_in,
        checkOut: r.check_out,
        guests: Number(r.guests),
        nights: Number(r.nights),
        totalPrice: Number(r.total_price),
        status: r.status,
        specialRequests: r.special_requests ?? undefined,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }),
    );

    const reviews = (
      this.sqlite.prepare('SELECT * FROM reviews').all() as Array<Record<string, any>>
    ).map(
      (r): ReviewEntity => ({
        id: r.id,
        dachaId: r.dacha_id,
        userId: r.user_id,
        userName: r.user_name,
        rating: Number(r.rating),
        comment: r.comment,
        createdAt: r.created_at,
      }),
    );

    return { users, refreshTokens, dachas, bookings, reviews };
  }

  private syncToSqlite(): void {
    if (!this.sqlite) return;
    const db = this.sqlite;
    db.exec('BEGIN TRANSACTION;');
    try {
      db.exec('DELETE FROM reviews; DELETE FROM bookings; DELETE FROM refresh_tokens; DELETE FROM dachas; DELETE FROM users;');

      const insUser = db.prepare(
        'INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      );
      for (const u of this.state.users) {
        insUser.run(u.id, u.fullName, u.email, u.phone, u.passwordHash, u.role, u.createdAt);
      }

      const insToken = db.prepare(
        'INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      );
      for (const t of this.state.refreshTokens) {
        insToken.run(t.id, t.userId, t.tokenHash, t.expiresAt, t.revoked ? 1 : 0, t.createdAt);
      }

      const insDacha = db.prepare(
        `INSERT INTO dachas (id, slug, title, region, district, address, description, price_per_night, weekend_price_per_night, max_guests, bedrooms, bathrooms, area_sqm, amenities, images, latitude, longitude, rating, reviews_count, is_featured, is_active, owner_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const d of this.state.dachas) {
        insDacha.run(
          d.id,
          d.slug,
          d.title,
          d.region,
          d.district,
          d.address,
          d.description,
          d.pricePerNight,
          d.weekendPricePerNight,
          d.maxGuests,
          d.bedrooms,
          d.bathrooms,
          d.areaSqm,
          JSON.stringify(d.amenities),
          JSON.stringify(d.images),
          d.latitude,
          d.longitude,
          d.rating,
          d.reviewsCount,
          d.isFeatured ? 1 : 0,
          d.isActive ? 1 : 0,
          d.ownerId,
          d.createdAt,
          d.updatedAt,
        );
      }

      const insBooking = db.prepare(
        `INSERT INTO bookings (id, dacha_id, user_id, check_in, check_out, guests, nights, total_price, status, special_requests, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const b of this.state.bookings) {
        insBooking.run(
          b.id,
          b.dachaId,
          b.userId,
          b.checkIn,
          b.checkOut,
          b.guests,
          b.nights,
          b.totalPrice,
          b.status,
          b.specialRequests ?? null,
          b.createdAt,
          b.updatedAt,
        );
      }

      const insReview = db.prepare(
        `INSERT INTO reviews (id, dacha_id, user_id, user_name, rating, comment, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const r of this.state.reviews) {
        insReview.run(r.id, r.dachaId, r.userId, r.userName, r.rating, r.comment, r.createdAt);
      }

      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  private async ensurePostgresSchema(): Promise<void> {
    if (!this.pool) return;
    await this.pool.query(this.getSchemaSql());
  }

  private async loadFromPostgres(): Promise<DatabaseState | null> {
    if (!this.pool) return null;
    const usersRes = await this.pool.query('SELECT * FROM users');
    if (usersRes.rows.length === 0) return null;

    const [tokensRes, dachasRes, bookingsRes, reviewsRes] = await Promise.all([
      this.pool.query('SELECT * FROM refresh_tokens'),
      this.pool.query('SELECT * FROM dachas'),
      this.pool.query('SELECT * FROM bookings'),
      this.pool.query('SELECT * FROM reviews'),
    ]);

    return {
      users: usersRes.rows.map((r) => ({
        id: r.id,
        fullName: r.full_name,
        email: r.email,
        phone: r.phone,
        passwordHash: r.password_hash,
        role: r.role,
        createdAt: r.created_at,
      })),
      refreshTokens: tokensRes.rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        tokenHash: r.token_hash,
        expiresAt: r.expires_at,
        revoked: Boolean(r.revoked),
        createdAt: r.created_at,
      })),
      dachas: dachasRes.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        region: r.region,
        district: r.district,
        address: r.address,
        description: r.description,
        pricePerNight: Number(r.price_per_night),
        weekendPricePerNight: Number(r.weekend_price_per_night),
        maxGuests: Number(r.max_guests),
        bedrooms: Number(r.bedrooms),
        bathrooms: Number(r.bathrooms),
        areaSqm: Number(r.area_sqm),
        amenities: JSON.parse(r.amenities),
        images: JSON.parse(r.images),
        latitude: Number(r.latitude),
        longitude: Number(r.longitude),
        rating: Number(r.rating),
        reviewsCount: Number(r.reviews_count),
        isFeatured: Boolean(r.is_featured),
        isActive: Boolean(r.is_active),
        ownerId: r.owner_id,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
      bookings: bookingsRes.rows.map((r) => ({
        id: r.id,
        dachaId: r.dacha_id,
        userId: r.user_id,
        checkIn: r.check_in,
        checkOut: r.check_out,
        guests: Number(r.guests),
        nights: Number(r.nights),
        totalPrice: Number(r.total_price),
        status: r.status,
        specialRequests: r.special_requests ?? undefined,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
      reviews: reviewsRes.rows.map((r) => ({
        id: r.id,
        dachaId: r.dacha_id,
        userId: r.user_id,
        userName: r.user_name,
        rating: Number(r.rating),
        comment: r.comment,
        createdAt: r.created_at,
      })),
    };
  }

  private async syncToPostgres(): Promise<void> {
    if (!this.pool) return;
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'DELETE FROM reviews; DELETE FROM bookings; DELETE FROM refresh_tokens; DELETE FROM dachas; DELETE FROM users;',
      );

      for (const u of this.state.users) {
        await client.query(
          'INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
          [u.id, u.fullName, u.email, u.phone, u.passwordHash, u.role, u.createdAt],
        );
      }

      for (const t of this.state.refreshTokens) {
        await client.query(
          'INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at) VALUES ($1,$2,$3,$4,$5,$6)',
          [t.id, t.userId, t.tokenHash, t.expiresAt, t.revoked ? 1 : 0, t.createdAt],
        );
      }

      for (const d of this.state.dachas) {
        await client.query(
          `INSERT INTO dachas (id, slug, title, region, district, address, description, price_per_night, weekend_price_per_night, max_guests, bedrooms, bathrooms, area_sqm, amenities, images, latitude, longitude, rating, reviews_count, is_featured, is_active, owner_id, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
          [
            d.id,
            d.slug,
            d.title,
            d.region,
            d.district,
            d.address,
            d.description,
            d.pricePerNight,
            d.weekendPricePerNight,
            d.maxGuests,
            d.bedrooms,
            d.bathrooms,
            d.areaSqm,
            JSON.stringify(d.amenities),
            JSON.stringify(d.images),
            d.latitude,
            d.longitude,
            d.rating,
            d.reviewsCount,
            d.isFeatured ? 1 : 0,
            d.isActive ? 1 : 0,
            d.ownerId,
            d.createdAt,
            d.updatedAt,
          ],
        );
      }

      for (const b of this.state.bookings) {
        await client.query(
          `INSERT INTO bookings (id, dacha_id, user_id, check_in, check_out, guests, nights, total_price, status, special_requests, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
          [
            b.id,
            b.dachaId,
            b.userId,
            b.checkIn,
            b.checkOut,
            b.guests,
            b.nights,
            b.totalPrice,
            b.status,
            b.specialRequests ?? null,
            b.createdAt,
            b.updatedAt,
          ],
        );
      }

      for (const r of this.state.reviews) {
        await client.query(
          `INSERT INTO reviews (id, dacha_id, user_id, user_name, rating, comment, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [r.id, r.dachaId, r.userId, r.userName, r.rating, r.comment, r.createdAt],
        );
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
