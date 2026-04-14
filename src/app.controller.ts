import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { MockStoreService } from './store/mock-store.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly mockStoreService: MockStoreService,
  ) {}

  @Get()
  getRoot() {
    return this.appService.getRoot();
  }

  @Get('health')
  async getHealth() {
    return await this.mockStoreService.getHealth();
  }

  @Get('api/ping')
  getPing() {
    return this.appService.getPing();
  }
}
