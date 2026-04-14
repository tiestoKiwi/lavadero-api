export declare class AppService {
    getRoot(): {
        name: string;
        version: string;
        status: string;
        source: string;
        description: string;
        endpoints: string[];
    };
    getPing(): {
        pong: boolean;
        time: string;
    };
}
