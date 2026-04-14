"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const admin_controller_1 = require("./controllers/admin.controller");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const customers_controller_1 = require("./controllers/customers.controller");
const dashboard_controller_1 = require("./controllers/dashboard.controller");
const locations_controller_1 = require("./controllers/locations.controller");
const reservations_controller_1 = require("./controllers/reservations.controller");
const services_controller_1 = require("./controllers/services.controller");
const mock_store_service_1 = require("./store/mock-store.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [],
        controllers: [
            app_controller_1.AppController,
            admin_controller_1.AdminController,
            dashboard_controller_1.DashboardController,
            reservations_controller_1.ReservationsController,
            customers_controller_1.CustomersController,
            services_controller_1.ServicesController,
            locations_controller_1.LocationsController,
        ],
        providers: [app_service_1.AppService, mock_store_service_1.MockStoreService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map