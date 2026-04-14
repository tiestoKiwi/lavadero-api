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
  getFilters() {
    return this.mockStoreService.getReservationFilters();
  }

  @Get()
  getReservations(
    @Query('status') status?: string,
    @Query('location') location?: string,
    @Query('search') search?: string,
  ) {
    return this.mockStoreService.getReservations({ status, location, search });
  }

  @Get(':id')
  getReservation(@Param('id') id: string) {
    return this.mockStoreService.getReservationById(id);
  }

  @Post()
  createReservation(@Body() body: Record<string, unknown>) {
    return this.mockStoreService.createReservation(body);
  }

  @Patch(':id')
  updateReservation(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.mockStoreService.updateReservation(id, body);
  }

  @Delete(':id')
  removeReservation(@Param('id') id: string) {
    return this.mockStoreService.deleteReservation(id);
  }
}
