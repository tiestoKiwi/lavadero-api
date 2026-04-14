import { Body, Controller, Get, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/admin')
export class AdminController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get('demo-accounts')
  async getDemoAccounts() {
    const data = await this.mockStoreService.getDemoAccounts();
    return { data, total: data.length };
  }

  @Post('login')
  async login(@Body() body: Record<string, unknown>) {
    return await this.mockStoreService.login(body);
  }
}
