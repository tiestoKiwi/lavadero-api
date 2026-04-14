import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/customers')
export class CustomersController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get()
  async getCustomers() {
    const data = await this.mockStoreService.getCustomers();
    return { data, total: data.length };
  }

  @Get(':id')
  async getCustomer(@Param('id') id: string) {
    return await this.mockStoreService.getCustomerById(id);
  }

  @Post()
  async createCustomer(@Body() body: Record<string, unknown>) {
    return await this.mockStoreService.createCustomer(body);
  }

  @Patch(':id')
  async updateCustomer(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return await this.mockStoreService.updateCustomer(id, body);
  }

  @Delete(':id')
  async removeCustomer(@Param('id') id: string) {
    return await this.mockStoreService.deleteCustomer(id);
  }
}
