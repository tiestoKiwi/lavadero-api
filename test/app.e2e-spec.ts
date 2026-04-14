import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect((response) => {
        expect(response.body).toEqual(
          expect.objectContaining({
            name: 'lavadero-api',
            status: 'ok',
            source: 'database',
          }),
        );
      });
  });

  it('/api/dashboard (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/dashboard')
      .expect(200)
      .expect((response) => {
        expect(response.body.summary).toEqual(
          expect.objectContaining({
            reservationsToday: 5,
            activeNow: 1,
          }),
        );
      });
  });

  it('/api/admin/login (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/admin/login')
      .send({
        email: 'paula.medina@lavaderocentral.test',
        password: 'devhash_staff_1',
      })
      .expect(201)
      .expect((response) => {
        expect(response.body).toEqual(
          expect.objectContaining({
            mode: 'database',
            token: expect.stringContaining('staff-'),
          }),
        );
      });
  });
});
