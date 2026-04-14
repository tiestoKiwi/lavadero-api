import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/customers')
export class CustomersController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get()
  getCustomers() {
    const data = this.mockStoreService.getCustomers();
    return { data, total: data.length };
  }

  @Get(':id')
  getCustomer(@Param('id') id: string) {
    return this.mockStoreService.getCustomerById(id);
  }

  @Post()
  createCustomer(@Body() body: Record<string, unknown>) {
    return this.mockStoreService.createCustomer(body);
  }

  @Patch(':id')
  updateCustomer(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.mockStoreService.updateCustomer(id, body);
  }

  @Delete(':id')
  removeCustomer(@Param('id') id: string) {
    return this.mockStoreService.deleteCustomer(id);
  }
}
