import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 'dch-001' })
  @IsString()
  @IsNotEmpty()
  dachaId: string;

  @ApiProperty({ example: '2026-12-25', description: 'Kirish sanasi (YYYY-MM-DD)' })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'checkIn sanasi YYYY-MM-DD formatida boʻlishi kerak',
  })
  checkIn: string;

  @ApiProperty({ example: '2026-12-27', description: 'Chiqish sanasi (YYYY-MM-DD)' })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'checkOut sanasi YYYY-MM-DD formatida boʻlishi kerak',
  })
  checkOut: string;

  @ApiProperty({ example: 6, minimum: 1 })
  @IsInt()
  @Min(1, { message: 'Mehmonlar soni kamida 1 ta boʻlishi kerak' })
  guests: number;

  @ApiPropertyOptional({ example: 'Basseynni oldindan isitib qoʻysangiz' })
  @IsOptional()
  @IsString()
  specialRequests?: string;
}

export class UpdateBookingStatusDto {
  @ApiProperty({ enum: ['CONFIRMED', 'CANCELED', 'COMPLETED'] })
  @IsIn(['CONFIRMED', 'CANCELED', 'COMPLETED'])
  status: 'CONFIRMED' | 'CANCELED' | 'COMPLETED';
}
