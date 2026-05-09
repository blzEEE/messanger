"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PresenceService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = require("ioredis");
let PresenceService = class PresenceService {
    constructor(config) {
        this.config = config;
    }
    onModuleInit() {
        this.redis = new ioredis_1.default(this.config.get('REDIS_URL'));
    }
    async setOnline(userId, socketId) {
        await this.redis.set(`user:${userId}:status`, 'online');
        await this.redis.set(`user:${userId}:socket`, socketId);
    }
    async setOffline(userId) {
        await this.redis.set(`user:${userId}:status`, 'offline');
        await this.redis.del(`user:${userId}:socket`);
    }
    async getSocketId(userId) {
        return this.redis.get(`user:${userId}:socket`);
    }
    async isOnline(userId) {
        const status = await this.redis.get(`user:${userId}:status`);
        return status === 'online';
    }
    async setTyping(userId, chatId) {
        await this.redis.set(`user:${userId}:typing:${chatId}`, '1', 'EX', 5);
    }
    async clearTyping(userId, chatId) {
        await this.redis.del(`user:${userId}:typing:${chatId}`);
    }
};
exports.PresenceService = PresenceService;
exports.PresenceService = PresenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], PresenceService);
//# sourceMappingURL=presence.service.js.map