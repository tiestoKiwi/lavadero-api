import { MockStoreService } from '../store/mock-store.service';
export declare class LocationsController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getLocations(): {
        data: {
            id: string;
            name: string;
            occupancy: string;
            capacity: string;
            note: string;
        }[];
        total: number;
    };
    getLocation(id: string): import("../store/mock-data").LocationItem;
    createLocation(body: Record<string, unknown>): import("../store/mock-data").LocationItem;
    updateLocation(id: string, body: Record<string, unknown>): import("../store/mock-data").LocationItem;
    removeLocation(id: string): {
        deleted: boolean;
        data: import("../store/mock-data").LocationItem;
    };
}
