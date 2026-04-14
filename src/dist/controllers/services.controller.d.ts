import { MockStoreService } from '../store/mock-store.service';
export declare class ServicesController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getServices(): Promise<{
        data: {
            id: string;
            dbId: number;
            name: string;
            price: number;
            margin: string;
            duration: string;
            isActive: boolean;
        }[];
        total: number;
    }>;
    getService(id: string): Promise<{
        id: string;
        dbId: number;
        name: string;
        price: number;
        margin: string;
        duration: string;
        isActive: boolean;
    }>;
    createService(body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
        name: string;
        price: number;
        margin: string;
        duration: string;
        isActive: boolean;
    }>;
    updateService(id: string, body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
        name: string;
        price: number;
        margin: string;
        duration: string;
        isActive: boolean;
    }>;
    removeService(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
}
