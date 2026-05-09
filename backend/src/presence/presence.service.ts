import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class PresenceService implements OnModuleInit {
  private redis: Redis;

  constructor(private config: ConfigService) {}

  onModuleInit() {
    this.redis = new Redis(this.config.get<string>('REDIS_URL'));
  }

  async setOnline(userId: string, socketId: string): Promise<void> {
    await this.redis.set(`user:${userId}:status`, 'online');
    await this.redis.set(`user:${userId}:socket`, socketId);
  }

  async setOffline(userId: string): Promise<void> {
    await this.redis.set(`user:${userId}:status`, 'offline');
    await this.redis.del(`user:${userId}:socket`);
  }

  async getSocketId(userId: string): Promise<string | null> {
    return this.redis.get(`user:${userId}:socket`);
  }

  async isOnline(userId: string): Promise<boolean> {
    const status = await this.redis.get(`user:${userId}:status`);
    return status === 'online';
  }

  async setTyping(userId: string, chatId: string): Promise<void> {
    await this.redis.set(`user:${userId}:typing:${chatId}`, '1', 'EX', 5);
  }

  async clearTyping(userId: string, chatId: string): Promise<void> {
    await this.redis.del(`user:${userId}:typing:${chatId}`);
  }
}
