import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class DachaQueryDto {
  @ApiPropertyOptional({ description: 'Qidiruv soʻzi (nomi, hudud, tavsif)' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ description: 'Hudud yoki tuman (masalan: Chorvoq, Chimyon)' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({ description: 'Minimal kunlik narx (soʻm)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Maksimal kunlik narx (soʻm)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Minimal mehmonlar soni' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  guests?: number;

  @ApiPropertyOptional({ description: 'Qulayliklar (vergul bilan: Sauna,Wi-Fi)' })
  @IsOptional()
  @IsString()
  amenities?: string;

  @ApiPropertyOptional({ description: 'Faqat tanlangan (featured) dachalar' })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  featured?: boolean;

  @ApiPropertyOptional({
    enum: ['rating', 'price_asc', 'price_desc', 'newest'],
    default: 'rating',
  })
  @IsOptional()
  @IsIn(['rating', 'price_asc', 'price_desc', 'newest'])
  sortBy?: 'rating' | 'price_asc' | 'price_desc' | 'newest';

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

export class CreateDachaDto {
  @ApiProperty({ example: 'Beldersoy Pine Villa' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Toshkent viloyati' })
  @IsString()
  @IsNotEmpty()
  region: string;

  @ApiProperty({ example: 'Beldersoy' })
  @IsString()
  @IsNotEmpty()
  district: string;

  @ApiProperty({ example: 'Boʻstonliq tumani, Beldersoy koʻchasi, 7' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: 'Togʻ yonbagʻrida joylashgan qulay va zamonaviy dacha.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 2000000 })
  @IsNumber()
  @Min(100000)
  pricePerNight: number;

  @ApiPropertyOptional({ example: 2500000 })
  @IsOptional()
  @IsNumber()
  @Min(100000)
  weekendPricePerNight?: number;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  @Max(60)
  maxGuests: number;

  @ApiProperty({ example: 4 })
  @IsInt()
  @Min(1)
  bedrooms: number;

  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(1)
  bathrooms: number;

  @ApiProperty({ example: 220 })
  @IsInt()
  @Min(20)
  areaSqm: number;

  @ApiProperty({ example: ['Isitiladigan basseyn', 'Sauna', 'Wi-Fi'] })
  @IsArray()
  @IsString({ each: true })
  amenities: string[];

  @ApiProperty({
    example: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  images: string[];

  @ApiPropertyOptional({ example: 41.51 })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ example: 69.98 })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}

export class UpdateDachaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(100000)
  pricePerNight?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(100000)
  weekendPricePerNight?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  maxGuests?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateReviewDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'Ajoyib dacha, hammasi toza va qulay!' })
  @IsString()
  @IsNotEmpty()
  comment: string;
}
