export type UserRole = 'USER' | 'OWNER' | 'ADMIN';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'COMPLETED';

export interface UserEntity {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface RefreshTokenEntity {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  revoked: boolean;
  createdAt: string;
}

export interface ReviewEntity {
  id: string;
  dachaId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DachaEntity {
  id: string;
  slug: string;
  title: string;
  region: string;
  district: string;
  address: string;
  description: string;
  pricePerNight: number;
  weekendPricePerNight: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  amenities: string[];
  images: string[];
  latitude: number;
  longitude: number;
  rating: number;
  reviewsCount: number;
  isFeatured: boolean;
  isActive: boolean;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingEntity {
  id: string;
  dachaId: string;
  userId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  totalPrice: number;
  status: BookingStatus;
  specialRequests?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseState {
  users: UserEntity[];
  refreshTokens: RefreshTokenEntity[];
  dachas: DachaEntity[];
  bookings: BookingEntity[];
  reviews: ReviewEntity[];
}
