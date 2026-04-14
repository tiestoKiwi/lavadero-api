import { MockStoreService } from '../store/mock-store.service';
export declare class LocationsController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getLocations(): Promise<{
        data: {
            id: string;
            dbId: number;
            name: string;
            occupancy: string;
            capacity: string;
            note: string;
            city: string;
        }[];
        total: number;
    }>;
    getLocation(id: string): Promise<{
        id: string;
        dbId: number;
        name: string;
        occupancy: string;
        capacity: string;
        note: string;
        city: string;
    }>;
    createLocation(body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
        name: string;
        occupancy: string;
        capacity: string;
        note: string;
        city: string;
    }>;
    updateLocation(id: string, body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
        name: string;
        occupancy: string;
        capacity: string;
        note: string;
        city: string;
    }>;
    removeLocation(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
}
