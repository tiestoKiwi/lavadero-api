interface ReservationFilters {
    status?: string;
    location?: string;
    search?: string;
}
export declare class MockStoreService {
    private readonly pool;
    getHealth(): Promise<{
        ok: boolean;
        db: boolean;
        service: string;
        timestamp: string;
    }>;
    getDemoAccounts(): Promise<{
        id: string;
        name: string;
        role: string;
        email: string;
        password: string;
        location: string | null;
        company: string | null;
    }[]>;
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
    getDashboard(): Promise<{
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
    }>;
    getReservationFilters(): Promise<{
        statusOptions: string[];
        locationOptions: string[];
    }>;
    getReservations(filters: ReservationFilters): Promise<{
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
    getReservationById(id: string): Promise<{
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
    deleteReservation(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
    getCustomers(): Promise<{
        id: string;
        dbId: number;
        name: string;
        segment: string;
        lifetimeValue: number;
        nextReservation: string;
        status: string;
        notes: string;
    }[]>;
    getCustomerById(id: string): Promise<{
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
    deleteCustomer(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
    getServices(): Promise<{
        id: string;
        dbId: number;
        name: string;
        price: number;
        margin: string;
        duration: string;
        isActive: boolean;
    }[]>;
    getServiceById(id: string): Promise<{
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
    deleteService(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
    getLocations(): Promise<{
        id: string;
        dbId: number;
        name: string;
        occupancy: string;
        capacity: string;
        note: string;
        city: string;
    }[]>;
    getLocationById(id: string): Promise<{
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
    deleteLocation(id: string): Promise<{
        deleted: boolean;
        data: {
            id: string;
            status: string;
        };
    }>;
    private mapReservation;
    private mapCustomer;
    private mapService;
    private mapLocation;
    private buildWeeklyTrend;
    private buildAlerts;
    private resolveCompanyId;
    private resolveCustomerId;
    private resolveLocation;
    private resolveService;
    private resolveVehicleId;
    private resolveScheduledStart;
    private assignStaffIfProvided;
    private normalizeStatusFilter;
    private normalizeSource;
    private normalizePaymentForWrite;
    private mapSource;
    private mapStatus;
    private mapPayment;
    private formatStaffRole;
    private formatIdentifier;
    private parseExternalIdentifier;
    private formatTime;
    private formatUpcomingDate;
    private pickColor;
    private toTitleCase;
    private dateKey;
    private addMinutes;
    private parseDurationToMinutes;
    private resolveActiveFlag;
    private readRequiredString;
    private readOptionalString;
    private readOptionalNullableString;
    private readNumber;
    private readOptionalNumber;
    private readBooleanAsTinyInt;
}
export {};
