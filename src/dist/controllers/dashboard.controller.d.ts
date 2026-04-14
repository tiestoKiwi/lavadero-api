import { MockStoreService } from '../store/mock-store.service';
export declare class DashboardController {
    private readonly mockStoreService;
    constructor(mockStoreService: MockStoreService);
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
}
