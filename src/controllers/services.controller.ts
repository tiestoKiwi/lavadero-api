import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/services')
export class ServicesController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get()
  getServices() {
    const data = this.mockStoreService.getServices();
    return { data, total: data.length };
  }

  @Get(':id')
  getService(@Param('id') id: string) {
    return this.mockStoreService.getServiceById(id);
  }

  @Post()
  createService(@Body() body: Record<string, unknown>) {
    return this.mockStoreService.createService(body);
  }

  @Patch(':id')
  updateService(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.mockStoreService.updateService(id, body);
  }

  @Delete(':id')
  removeService(@Param('id') id: string) {
    return this.mockStoreService.deleteService(id);
  }
}
