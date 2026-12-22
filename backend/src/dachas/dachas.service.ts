import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { DatabaseService } from '../database/database.service';
import { DachaEntity, ReviewEntity } from '../database/database.types';
import {
  CreateDachaDto,
  CreateReviewDto,
  DachaQueryDto,
  UpdateDachaDto,
} from './dto/dacha.dto';

@Injectable()
export class DachasService {
  constructor(private readonly db: DatabaseService) {}

  findAll(query: DachaQueryDto) {
    const state = this.db.getState();
    let list = state.dachas.filter((d) => d.isActive);

    if (query.q?.trim()) {
      const needle = query.q.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(needle) ||
          d.region.toLowerCase().includes(needle) ||
          d.district.toLowerCase().includes(needle) ||
          d.description.toLowerCase().includes(needle),
      );
    }

    if (query.region?.trim()) {
      const reg = query.region.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.region.toLowerCase().includes(reg) ||
          d.district.toLowerCase().includes(reg),
      );
    }

    if (query.minPrice !== undefined) {
      list = list.filter((d) => d.pricePerNight >= query.minPrice!);
    }

    if (query.maxPrice !== undefined) {
      list = list.filter((d) => d.pricePerNight <= query.maxPrice!);
    }

    if (query.guests !== undefined) {
      list = list.filter((d) => d.maxGuests >= query.guests!);
    }

    if (query.featured) {
      list = list.filter((d) => d.isFeatured);
    }

    if (query.amenities?.trim()) {
      const wanted = query.amenities
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (wanted.length > 0) {
        list = list.filter((d) =>
          wanted.every((w) =>
            d.amenities.some((a) => a.toLowerCase().includes(w)),
          ),
        );
      }
    }

    const sortBy = query.sortBy ?? 'rating';
    list = [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePerNight - b.pricePerNight;
      if (sortBy === 'price_desc') return b.pricePerNight - a.pricePerNight;
      if (sortBy === 'newest')
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return b.rating - a.rating;
    });

    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const items = list.slice(offset, offset + limit);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  getRegionsSummary() {
    const dachas = this.db.getState().dachas.filter((d) => d.isActive);
    const counts = new Map<string, number>();
    for (const d of dachas) {
      counts.set(d.district, (counts.get(d.district) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([district, count]) => ({
      district,
      count,
    }));
  }

  findBySlug(slug: string) {
    const state = this.db.getState();
    const dacha = state.dachas.find((d) => d.slug === slug && d.isActive);
    if (!dacha) {
      throw new NotFoundException('Dacha topilmadi');
    }
    const reviews = state.reviews.filter((r) => r.dachaId === dacha.id);
    const owner = state.users.find((u) => u.id === dacha.ownerId);
    const bookedRanges = state.bookings
      .filter(
        (b) =>
          b.dachaId === dacha.id &&
          (b.status === 'PENDING' || b.status === 'CONFIRMED'),
      )
      .map((b) => ({
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        status: b.status,
      }));

    return {
      ...dacha,
      owner: owner
        ? { id: owner.id, fullName: owner.fullName, phone: owner.phone }
        : null,
      reviews,
      bookedRanges,
    };
  }

  findById(id: string): DachaEntity {
    const dacha = this.db.getState().dachas.find((d) => d.id === id);
    if (!dacha) {
      throw new NotFoundException('Dacha topilmadi');
    }
    return dacha;
  }

  async create(dto: CreateDachaDto, user: AuthenticatedUser) {
    const state = this.db.getState();
    const now = new Date().toISOString();
    const baseSlug = this.slugify(dto.title);
    const slug = state.dachas.some((d) => d.slug === baseSlug)
      ? `${baseSlug}-${randomUUID().slice(0, 4)}`
      : baseSlug;

    const dacha: DachaEntity = {
      id: `dch-${randomUUID().slice(0, 8)}`,
      slug,
      title: dto.title.trim(),
      region: dto.region.trim(),
      district: dto.district.trim(),
      address: dto.address.trim(),
      description: dto.description.trim(),
      pricePerNight: dto.pricePerNight,
      weekendPricePerNight:
        dto.weekendPricePerNight ?? Math.round(dto.pricePerNight * 1.25),
      maxGuests: dto.maxGuests,
      bedrooms: dto.bedrooms,
      bathrooms: dto.bathrooms,
      areaSqm: dto.areaSqm,
      amenities: dto.amenities,
      images: dto.images,
      latitude: dto.latitude ?? 41.55,
      longitude: dto.longitude ?? 70.01,
      rating: 5.0,
      reviewsCount: 0,
      isFeatured: false,
      isActive: true,
      ownerId: user.sub,
      createdAt: now,
      updatedAt: now,
    };

    state.dachas.unshift(dacha);
    await this.db.persist();
    return dacha;
  }

  async update(id: string, dto: UpdateDachaDto, user: AuthenticatedUser) {
    const dacha = this.findById(id);
    if (dacha.ownerId !== user.sub && user.role !== 'ADMIN') {
      throw new ForbiddenException('Faqat dacha egasi yoki admin tahrirlashi mumkin');
    }

    Object.assign(dacha, {
      ...dto,
      updatedAt: new Date().toISOString(),
    });
    await this.db.persist();
    return dacha;
  }

  async remove(id: string, user: AuthenticatedUser) {
    const state = this.db.getState();
    const idx = state.dachas.findIndex((d) => d.id === id);
    if (idx === -1) {
      throw new NotFoundException('Dacha topilmadi');
    }
    const dacha = state.dachas[idx];
    if (dacha.ownerId !== user.sub && user.role !== 'ADMIN') {
      throw new ForbiddenException('Faqat dacha egasi yoki admin oʻchirishi mumkin');
    }
    dacha.isActive = false;
    dacha.updatedAt = new Date().toISOString();
    await this.db.persist();
    return { success: true, id };
  }

  async addReview(dachaId: string, dto: CreateReviewDto, user: AuthenticatedUser) {
    const state = this.db.getState();
    const dacha = state.dachas.find((d) => d.id === dachaId && d.isActive);
    if (!dacha) {
      throw new NotFoundException('Dacha topilmadi');
    }

    const author = state.users.find((u) => u.id === user.sub);
    const review: ReviewEntity = {
      id: `rev-${randomUUID().slice(0, 8)}`,
      dachaId,
      userId: user.sub,
      userName: author?.fullName || user.email,
      rating: dto.rating,
      comment: dto.comment.trim(),
      createdAt: new Date().toISOString(),
    };

    state.reviews.unshift(review);
    const dachaReviews = state.reviews.filter((r) => r.dachaId === dachaId);
    const avg =
      dachaReviews.reduce((acc, r) => acc + r.rating, 0) / dachaReviews.length;
    dacha.rating = Math.round(avg * 10) / 10;
    dacha.reviewsCount = dachaReviews.length;
    dacha.updatedAt = new Date().toISOString();

    await this.db.persist();
    return review;
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[ʻ’'`]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
