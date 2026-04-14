export interface DemoAccount {
    id: string;
    name: string;
    role: string;
    email: string;
    password: string;
}
export interface Reservation {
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
}
export interface Customer {
    id: string;
    name: string;
    segment: string;
    lifetimeValue: number;
    nextReservation: string;
    status: string;
    notes: string;
}
export interface ServiceItem {
    id: string;
    name: string;
    price: number;
    margin: string;
    duration: string;
}
export interface LocationItem {
    id: string;
    name: string;
    occupancy: string;
    capacity: string;
    note: string;
}
export interface TrendPoint {
    label: string;
    value: number;
}
export interface MixPoint {
    label: string;
    value: number;
    color: string;
}
export declare const demoAccountSeeds: DemoAccount[];
export declare const reservationSeeds: Reservation[];
export declare const customerSeeds: Customer[];
export declare const serviceSeeds: ServiceItem[];
export declare const locationSeeds: LocationItem[];
export declare const financeAlerts: string[];
export declare const dashboardTrendSeeds: TrendPoint[];
export declare const weeklyCashTrendSeeds: TrendPoint[];
export declare const channelMixSeeds: MixPoint[];
export declare const statusMixSeeds: MixPoint[];
export declare const paymentMixSeeds: MixPoint[];
