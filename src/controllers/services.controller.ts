import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/services')
export class ServicesController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get()
  async getServices() {
    const data = await this.mockStoreService.getServices();
    return { data, total: data.length };
  }

  @Get(':id')
  async getService(@Param('id') id: string) {
    return await this.mockStoreService.getServiceById(id);
  }

  @Post()
  async createService(@Body() body: Record<string, unknown>) {
    return await this.mockStoreService.createService(body);
  }

  @Patch(':id')
  async updateService(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return await this.mockStoreService.updateService(id, body);
  }

  @Delete(':id')
  async removeService(@Param('id') id: string) {
    return await this.mockStoreService.deleteService(id);
  }
}
