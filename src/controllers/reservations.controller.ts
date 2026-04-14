import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/reservations')
export class ReservationsController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get('meta/filters')
  async getFilters() {
    return await this.mockStoreService.getReservationFilters();
  }

  @Get()
  async getReservations(
    @Query('status') status?: string,
    @Query('location') location?: string,
    @Query('search') search?: string,
  ) {
    return await this.mockStoreService.getReservations({ status, location, search });
  }

  @Get(':id')
  async getReservation(@Param('id') id: string) {
    return await this.mockStoreService.getReservationById(id);
  }

  @Post()
  async createReservation(@Body() body: Record<string, unknown>) {
    return await this.mockStoreService.createReservation(body);
  }

  @Patch(':id')
  async updateReservation(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return await this.mockStoreService.updateReservation(id, body);
  }

  @Delete(':id')
  async removeReservation(@Param('id') id: string) {
    return await this.mockStoreService.deleteReservation(id);
  }
}
