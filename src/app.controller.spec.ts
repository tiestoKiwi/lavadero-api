import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MockStoreService } from './store/mock-store.service';

describe('AppController', () => {
  let appController: AppController;
  const mockStoreService = {
    getHealth: jest.fn().mockResolvedValue({
      ok: true,
      db: true,
      service: 'lavadero-api',
      timestamp: '2026-04-14T00:00:00.000Z',
    }),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: MockStoreService,
          useValue: mockStoreService,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should expose API metadata', () => {
      expect(appController.getRoot()).toEqual(
        expect.objectContaining({
          name: 'lavadero-api',
          status: 'ok',
          source: 'database',
        }),
      );
    });

    it('should return a database-backed health payload', async () => {
      await expect(appController.getHealth()).resolves.toEqual(
        expect.objectContaining({
          ok: true,
          db: true,
          service: 'lavadero-api',
        }),
      );
    });
  });
});
