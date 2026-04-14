import { MockStoreService } from '../store/mock-store.service';
export declare class CustomersController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getCustomers(): {
        data: {
            id: string;
            name: string;
            segment: string;
            lifetimeValue: number;
            nextReservation: string;
            status: string;
            notes: string;
        }[];
        total: number;
    };
    getCustomer(id: string): import("../store/mock-data").Customer;
    createCustomer(body: Record<string, unknown>): import("../store/mock-data").Customer;
    updateCustomer(id: string, body: Record<string, unknown>): import("../store/mock-data").Customer;
    removeCustomer(id: string): {
        deleted: boolean;
        data: import("../store/mock-data").Customer;
    };
}
