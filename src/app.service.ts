import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getRoot() {
    return {
      name: 'lavadero-api',
      version: '0.0.1',
      status: 'ok',
      source: 'database',
      description: 'API administrativa conectada a MariaDB para el panel del lavadero.',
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

  getPing() {
    return {
      pong: true,
      time: new Date().toISOString(),
    };
  }
}
