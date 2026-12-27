export interface Story {
    name: string;
    personality: string;
    slides: {
        label: string;
        value: string;
        message: string;
        title: string;
        image?: string;
        role?: string;
        symbol?: string;
        legendary?: boolean;
        description?: string;
        variants?: string[];
        rows?: [string, string][];
    }[];
}
