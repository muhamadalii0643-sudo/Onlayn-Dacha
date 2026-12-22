import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { DachasService } from './dachas.service';
import {
  CreateDachaDto,
  CreateReviewDto,
  DachaQueryDto,
  UpdateDachaDto,
} from './dto/dacha.dto';

@ApiTags('Dachas')
@Controller('dachas')
export class DachasController {
  constructor(private readonly dachasService: DachasService) {}

  @Get()
  @ApiOperation({ summary: 'Barcha dachalarni filtrlash va qidirish' })
  @ApiResponse({ status: 200, description: 'Dachalar roʻyxati va sahifalash' })
  findAll(@Query() query: DachaQueryDto) {
    return this.dachasService.findAll(query);
  }

  @Get('regions')
  @ApiOperation({ summary: 'Hududlar boʻyicha dachalar soni' })
  getRegions() {
    return this.dachasService.getRegionsSummary();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Dacha haqida toʻliq maʼlumot (slug boʻyicha)' })
  @ApiResponse({ status: 200, description: 'Dacha tafsilotlari, sharhlar va band kunlar' })
  @ApiResponse({ status: 404, description: 'Dacha topilmadi' })
  findOne(@Param('slug') slug: string) {
    return this.dachasService.findBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER', 'ADMIN')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi dacha qoʻshish (OWNER / ADMIN)' })
  @ApiResponse({ status: 201, description: 'Dacha muvaffaqiyatli yaratildi' })
  @ApiResponse({ status: 403, description: 'Ruxsat yoʻq' })
  create(@Body() dto: CreateDachaDto, @CurrentUser() user: AuthenticatedUser) {
    return this.dachasService.create(dto, user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Dacha maʼlumotlarini yangilash' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDachaDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.dachasService.update(id, dto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Dachani arxivlash / oʻchirish' })
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.dachasService.remove(id, user);
  }

  @Post(':id/reviews')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Dacha uchun sharh va baho qoldirish' })
  addReview(
    @Param('id') id: string,
    @Body() dto: CreateReviewDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.dachasService.addReview(id, dto, user);
  }
}
