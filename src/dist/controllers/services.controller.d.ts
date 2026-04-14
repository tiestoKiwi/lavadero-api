import { MockStoreService } from '../store/mock-store.service';
export declare class ServicesController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getServices(): {
        data: {
            id: string;
            name: string;
            price: number;
            margin: string;
            duration: string;
        }[];
        total: number;
    };
    getService(id: string): import("../store/mock-data").ServiceItem;
    createService(body: Record<string, unknown>): import("../store/mock-data").ServiceItem;
    updateService(id: string, body: Record<string, unknown>): import("../store/mock-data").ServiceItem;
    removeService(id: string): {
        deleted: boolean;
        data: import("../store/mock-data").ServiceItem;
    };
}
