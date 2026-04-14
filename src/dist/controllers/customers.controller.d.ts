import { MockStoreService } from '../store/mock-store.service';
export declare class CustomersController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getCustomers(): Promise<{
        data: {
            id: string;
            dbId: number;
            name: string;
            segment: string;
            lifetimeValue: number;
            nextReservation: string;
            status: string;
            notes: string;
        }[];
        total: number;
    }>;
    getCustomer(id: string): Promise<{
        id: string;
        dbId: number;
        name: string;
        segment: string;
        lifetimeValue: number;
        nextReservation: string;
        status: string;
        notes: string;
    }>;
    createCustomer(body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
        name: string;
        segment: string;
        lifetimeValue: number;
        nextReservation: string;
        status: string;
        notes: string;
    }>;
    updateCustomer(id: string, body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
        name: string;
        segment: string;
        lifetimeValue: number;
        nextReservation: string;
        status: string;
        notes: string;
    }>;
    removeCustomer(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
}
