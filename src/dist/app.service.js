"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
let AppService = class AppService {
    getRoot() {
        return {
            name: 'lavadero-api',
            version: '0.0.1',
            status: 'ok',
            description: 'API administrativa base para el panel del lavadero.',
            endpoints: [
                'GET /health',
                'GET /api/ping',
                'GET /api/dashboard',
                'GET /api/admin/demo-accounts',
                'POST /api/admin/login',
                'GET /api/reservations',
                'GET /api/customers',
                'GET /api/services',
                'GET /api/locations',
            ],
        };
    }
    getHealth() {
        return {
            ok: true,
            service: 'lavadero-api',
            timestamp: new Date().toISOString(),
        };
    }
    getPing() {
        return {
            pong: true,
            time: new Date().toISOString(),
        };
    }
};
exports.AppService = AppService;
exports.AppService = AppService = __decorate([
    (0, common_1.Injectable)()
], AppService);
//# sourceMappingURL=app.service.js.map