import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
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
}
