import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/locations')
export class LocationsController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get()
  getLocations() {
    const data = this.mockStoreService.getLocations();
    return { data, total: data.length };
  }

  @Get(':id')
  getLocation(@Param('id') id: string) {
    return this.mockStoreService.getLocationById(id);
  }

  @Post()
  createLocation(@Body() body: Record<string, unknown>) {
    return this.mockStoreService.createLocation(body);
  }

  @Patch(':id')
  updateLocation(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.mockStoreService.updateLocation(id, body);
  }

  @Delete(':id')
  removeLocation(@Param('id') id: string) {
    return this.mockStoreService.deleteLocation(id);
  }
}
