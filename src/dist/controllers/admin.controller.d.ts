import { MockStoreService } from '../store/mock-store.service';
export declare class AdminController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getDemoAccounts(): {
        data: {
            id: string;
            name: string;
            role: string;
            email: string;
            password: string;
        }[];
        total: number;
    };
    login(body: Record<string, unknown>): {
        mode: string;
        token: string;
        user: {
            id: string;
            name: string;
            role: string;
            email: string;
        };
    };
}
