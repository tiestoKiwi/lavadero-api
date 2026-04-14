import { MockStoreService } from '../store/mock-store.service';
export declare class AdminController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getDemoAccounts(): Promise<{
        data: {
            id: string;
            name: string;
            role: string;
            email: string;
            password: string;
            location: string | null;
            company: string | null;
        }[];
        total: number;
    }>;
    login(body: Record<string, unknown>): Promise<{
        mode: string;
        token: string;
        authMode: string;
        user: {
            id: string;
            name: string;
            role: string;
            email: string;
            location: string | null;
            company: string | null;
        };
    }>;
}
