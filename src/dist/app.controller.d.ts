import { AppService } from './app.service';
import { MockStoreService } from './store/mock-store.service';
export declare class AppController {
    private readonly appService;
    private readonly mockStoreService;
    constructor(appService: AppService, mockStoreService: MockStoreService);
    getRoot(): {
        name: string;
        version: string;
        status: string;
        source: string;
        description: string;
        endpoints: string[];
    };
    getHealth(): Promise<{
        ok: boolean;
        db: boolean;
        service: string;
        timestamp: string;
    }>;
    getPing(): {
        pong: boolean;
        time: string;
    };
}
