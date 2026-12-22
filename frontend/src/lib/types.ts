export interface DachaSummary {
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
}

export interface DachaDetail extends DachaSummary {
  owner: {
    id: string;
    fullName: string;
    phone: string;
  } | null;
  reviews: Array<{
    id: string;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
  bookedRanges: Array<{
    checkIn: string;
    checkOut: string;
    status: string;
  }>;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'USER' | 'OWNER' | 'ADMIN';
  createdAt: string;
}

export interface BookingRecord {
  id: string;
  dachaId: string;
  userId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'COMPLETED';
  specialRequests?: string;
  createdAt: string;
  dacha: {
    id: string;
    slug: string;
    title: string;
    district: string;
    image: string | null;
  } | null;
  guest: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
  } | null;
}

export interface MonitoringSummary {
  status: string;
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: {
    status: string;
    mode: string;
    dachasCount: number;
    bookingsCount: number;
    usersCount: number;
  };
  memory: {
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
  };
  requests: {
    total: number;
    active: number;
    errors: number;
    errorRatePercent: number;
    avgLatencyMs: number;
    byStatus: Record<string, number>;
  };
  topRoutes: Array<{
    route: string;
    count: number;
    errors: number;
    avgDurationMs: number;
  }>;
}
