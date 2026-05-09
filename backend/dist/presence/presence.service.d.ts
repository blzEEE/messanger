import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class PresenceService implements OnModuleInit {
    private config;
    private redis;
    constructor(config: ConfigService);
    onModuleInit(): void;
    setOnline(userId: string, socketId: string): Promise<void>;
    setOffline(userId: string): Promise<void>;
    getSocketId(userId: string): Promise<string | null>;
    isOnline(userId: string): Promise<boolean>;
    setTyping(userId: string, chatId: string): Promise<void>;
    clearTyping(userId: string, chatId: string): Promise<void>;
}
