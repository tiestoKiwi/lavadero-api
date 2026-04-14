import { type Customer, type LocationItem, type Reservation, type ServiceItem } from './mock-data';
interface ReservationFilters {
    status?: string;
    location?: string;
    search?: string;
}
export declare class MockStoreService {
    private readonly demoAccounts;
    private readonly reservations;
    private readonly customers;
    private readonly services;
    private readonly locations;
    getDemoAccounts(): {
        id: string;
        name: string;
        role: string;
        email: string;
        password: string;
    }[];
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
    getDashboard(): {
        summary: {
            reservationsToday: number;
            activeNow: number;
            completedToday: number;
            pendingPayments: number;
            pendingCollection: number;
            revenueToday: number;
            avgTicket: number;
            noShowRate: string;
        };
        sidebarStats: {
            label: string;
            value: string;
        }[];
        alerts: string[];
        charts: {
            dashboardTrend: {
                label: string;
                value: number;
            }[];
            weeklyCashTrend: {
                label: string;
                value: number;
            }[];
            channelMix: {
                label: string;
                value: number;
                color: string;
            }[];
            statusMix: {
                label: string;
                value: number;
                color: string;
            }[];
            paymentMix: {
                label: string;
                value: number;
                color: string;
            }[];
        };
    };
    getReservationFilters(): {
        statusOptions: string[];
        locationOptions: string[];
    };
    getReservations(filters: ReservationFilters): {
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
    getReservationById(id: string): Reservation;
    createReservation(body: Record<string, unknown>): Reservation;
    updateReservation(id: string, body: Record<string, unknown>): Reservation;
    deleteReservation(id: string): {
        deleted: boolean;
        data: Reservation;
    };
    getCustomers(): {
        id: string;
        name: string;
        segment: string;
        lifetimeValue: number;
        nextReservation: string;
        status: string;
        notes: string;
    }[];
    getCustomerById(id: string): Customer;
    createCustomer(body: Record<string, unknown>): Customer;
    updateCustomer(id: string, body: Record<string, unknown>): Customer;
    deleteCustomer(id: string): {
        deleted: boolean;
        data: Customer;
    };
    getServices(): {
        id: string;
        name: string;
        price: number;
        margin: string;
        duration: string;
    }[];
    getServiceById(id: string): ServiceItem;
    createService(body: Record<string, unknown>): ServiceItem;
    updateService(id: string, body: Record<string, unknown>): ServiceItem;
    deleteService(id: string): {
        deleted: boolean;
        data: ServiceItem;
    };
    getLocations(): {
        id: string;
        name: string;
        occupancy: string;
        capacity: string;
        note: string;
    }[];
    getLocationById(id: string): LocationItem;
    createLocation(body: Record<string, unknown>): LocationItem;
    updateLocation(id: string, body: Record<string, unknown>): LocationItem;
    deleteLocation(id: string): {
        deleted: boolean;
        data: LocationItem;
    };
    private normalizeFilter;
    private cloneItem;
    private findById;
    private removeById;
    private readRequiredString;
    private readOptionalString;
    private readNumber;
    private readOptionalNumber;
    private nextIdentifier;
}
export {};
