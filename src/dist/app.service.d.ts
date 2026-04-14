export declare class AppService {
    getRoot(): {
        name: string;
        version: string;
        status: string;
        description: string;
        endpoints: string[];
    };
    getHealth(): {
        ok: boolean;
        service: string;
        timestamp: string;
    };
    getPing(): {
        pong: boolean;
        time: string;
    };
}
