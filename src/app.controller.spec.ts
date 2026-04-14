import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should expose API metadata', () => {
      expect(appController.getRoot()).toEqual(
        expect.objectContaining({
          name: 'lavadero-api',
          status: 'ok',
        }),
      );
    });

    it('should return a healthy status payload', () => {
      expect(appController.getHealth()).toEqual(
        expect.objectContaining({
          ok: true,
          service: 'lavadero-api',
        }),
      );
    });
  });
});
