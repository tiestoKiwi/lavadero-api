import { Controller, Get } from '@nestjs/common';
import { MockStoreService } from '../store/mock-store.service';

@Controller('api/dashboard')
export class DashboardController {
  constructor(private readonly mockStoreService: MockStoreService) {}

  @Get()
  async getDashboard() {
    return await this.mockStoreService.getDashboard();
  }
}
