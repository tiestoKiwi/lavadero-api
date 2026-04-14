import { MockStoreService } from '../store/mock-store.service';
export declare class ReservationsController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
    getFilters(): Promise<{
        statusOptions: string[];
        locationOptions: string[];
    }>;
    getReservations(status?: string, location?: string, search?: string): Promise<{
        data: {
            id: string;
            dbId: number;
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
    }>;
    getReservation(id: string): Promise<{
        id: string;
        dbId: number;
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
    }>;
    createReservation(body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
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
    }>;
    updateReservation(id: string, body: Record<string, unknown>): Promise<{
        id: string;
        dbId: number;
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
    }>;
    removeReservation(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
}
