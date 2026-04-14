import { MockStoreService } from '../store/mock-store.service';
export declare class ReservationsController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getFilters(): {
        statusOptions: string[];
        locationOptions: string[];
    };
    getReservations(status?: string, location?: string, search?: string): {
        data: {
            id: string;
            customer: string;
            vehicle: string;
            plate: string;
            location: string;
            channel: string;
            status: string;
            time: string;
            duration: string;
            ticket: number;
            payment: string;
            staff: string;
            service: string;
        }[];
        total: number;
        filters: {
            statusOptions: string[];
            locationOptions: string[];
        };
    };
    getReservation(id: string): import("../store/mock-data").Reservation;
    createReservation(body: Record<string, unknown>): import("../store/mock-data").Reservation;
    updateReservation(id: string, body: Record<string, unknown>): import("../store/mock-data").Reservation;
    removeReservation(id: string): {
        deleted: boolean;
        data: import("../store/mock-data").Reservation;
    };
}
