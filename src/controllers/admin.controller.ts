import { Body, Controller, Get, Post } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/admin')
export class AdminController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get('demo-accounts')
  getDemoAccounts() {
    const data = this.mockStoreService.getDemoAccounts();
    return { data, total: data.length };
  }

  @Post('login')
  login(@Body() body: Record<string, unknown>) {
    return this.mockStoreService.login(body);
  }
}
