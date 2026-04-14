import { Module } from '@nestjs/common';
import { AdminController } from './controllers/admin.controller';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CustomersController } from './controllers/customers.controller';
import { DashboardController } from './controllers/dashboard.controller';
import { LocationsController } from './controllers/locations.controller';
import { ReservationsController } from './controllers/reservations.controller';
import { ServicesController } from './controllers/services.controller';
import { MockStoreService } from './store/mock-store.service';

@Module({
  imports: [],
  controllers: [
    AppController,
    AdminController,
    DashboardController,
    ReservationsController,
    CustomersController,
    ServicesController,
    LocationsController,
  ],
  providers: [AppService, MockStoreService],
})
export class AppModule {}
