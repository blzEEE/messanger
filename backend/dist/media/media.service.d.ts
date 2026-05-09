import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class MediaService implements OnModuleInit {
    private config;
    private client;
    private bucket;
    private readonly logger;
    constructor(config: ConfigService);
    onModuleInit(): Promise<void>;
    upload(file: Express.Multer.File): Promise<{
        url: string;
        key: string;
        mimeType: string;
        size: number;
    }>;
    getSignedUrl(key: string, expiry?: number): Promise<string>;
    delete(key: string): Promise<void>;
    private ensureBucket;
}
