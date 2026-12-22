import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Azizbek Normatov' })
  @IsString()
  @IsNotEmpty({ message: 'Ism-familiya kiritilishi shart' })
  fullName: string;

  @ApiProperty({ example: 'azizbek@example.uz' })
  @IsEmail({}, { message: 'Email manzil notoʻgʻri formatda' })
  email: string;

  @ApiProperty({ example: '+998901234567' })
  @IsString()
  @Matches(/^\+?[0-9]{9,15}$/, {
    message: 'Telefon raqami notoʻgʻri formatda (masalan: +998901234567)',
  })
  phone: string;

  @ApiProperty({ example: 'StrongPass123!', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat boʻlishi kerak' })
  password: string;

  @ApiProperty({ enum: ['USER', 'OWNER'], default: 'USER', required: false })
  @IsOptional()
  @IsIn(['USER', 'OWNER'])
  role?: 'USER' | 'OWNER';
}

export class LoginDto {
  @ApiProperty({ example: 'user@onlayndacha.uz' })
  @IsEmail({}, { message: 'Email manzil notoʻgʻri formatda' })
  email: string;

  @ApiProperty({ example: 'User1234!' })
  @IsString()
  @IsNotEmpty({ message: 'Parol kiritilishi shart' })
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Yangilash uchun refresh token' })
  @IsString()
  @IsNotEmpty({ message: 'Refresh token boʻsh boʻlishi mumkin emas' })
  refreshToken: string;
}
