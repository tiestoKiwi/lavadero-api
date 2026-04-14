import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/locations')
export class LocationsController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get()
  async getLocations() {
    const data = await this.mockStoreService.getLocations();
    return { data, total: data.length };
  }

  @Get(':id')
  async getLocation(@Param('id') id: string) {
    return await this.mockStoreService.getLocationById(id);
  }

  @Post()
  async createLocation(@Body() body: Record<string, unknown>) {
    return await this.mockStoreService.createLocation(body);
  }

  @Patch(':id')
  async updateLocation(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return await this.mockStoreService.updateLocation(id, body);
  }

  @Delete(':id')
  async removeLocation(@Param('id') id: string) {
    return await this.mockStoreService.deleteLocation(id);
  }
}
