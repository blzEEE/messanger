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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ChatGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const common_1 = require("@nestjs/common");
const socket_io_1 = require("socket.io");
const ws_auth_guard_1 = require("../auth/guards/ws-auth.guard");
const chats_service_1 = require("./chats.service");
const presence_service_1 = require("../presence/presence.service");
const users_service_1 = require("../users/users.service");
let ChatGateway = ChatGateway_1 = class ChatGateway {
    constructor(chatsService, presenceService, usersService) {
        this.chatsService = chatsService;
        this.presenceService = presenceService;
        this.usersService = usersService;
        this.logger = new common_1.Logger(ChatGateway_1.name);
    }
    async handleConnection(client) {
        const token = client.handshake?.auth?.token;
        if (!token) {
            client.disconnect();
            return;
        }
        try {
            const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
            const user = await this.usersService.findById(payload.sub);
            client.data.user = user;
            await this.presenceService.setOnline(user.id, client.id);
            await this.usersService.setOnlineStatus(user.id, true);
            const chats = await this.chatsService.getUserChats(user.id);
            for (const chat of chats) {
                client.join(`chat:${chat.id}`);
            }
            this.server.emit('presence:online', { userId: user.id });
            this.logger.log(`User ${user.id} connected`);
        }
        catch {
            client.disconnect();
        }
    }
    async handleDisconnect(client) {
        const user = client.data?.user;
        if (!user)
            return;
        await this.presenceService.setOffline(user.id);
        await this.usersService.setOnlineStatus(user.id, false);
        const lastSeenAt = new Date().toISOString();
        this.server.emit('presence:offline', { userId: user.id, lastSeenAt });
        this.logger.log(`User ${user.id} disconnected`);
    }
    async handleMessage(client, data) {
        const user = client.data.user;
        const message = await this.chatsService.saveMessage(data.chatId, user.id, data.content, data.type || 'text', data.replyToId);
        this.server.to(`chat:${data.chatId}`).emit('message:new', message);
        client.emit('message:delivered', { messageId: message.id });
    }
    async handleRead(client, data) {
        this.server
            .to(`chat:${data.chatId}`)
            .emit('message:read', { messageId: data.messageId, userId: client.data.user.id });
    }
    async handleTypingStart(client, data) {
        const user = client.data.user;
        await this.presenceService.setTyping(user.id, data.chatId);
        client.to(`chat:${data.chatId}`).emit('typing:update', {
            chatId: data.chatId,
            userId: user.id,
            isTyping: true,
        });
    }
    async handleTypingStop(client, data) {
        const user = client.data.user;
        await this.presenceService.clearTyping(user.id, data.chatId);
        client.to(`chat:${data.chatId}`).emit('typing:update', {
            chatId: data.chatId,
            userId: user.id,
            isTyping: false,
        });
    }
    async handleJoinChat(client, data) {
        const user = client.data.user;
        const isMember = await this.chatsService.isMember(data.chatId, user.id);
        if (isMember) {
            client.join(`chat:${data.chatId}`);
        }
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('message:send'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleMessage", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('message:read'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleRead", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('typing:start'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleTypingStart", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('typing:stop'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleTypingStop", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('chat:join'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleJoinChat", null);
exports.ChatGateway = ChatGateway = ChatGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({ cors: true, namespace: '/' }),
    __metadata("design:paramtypes", [chats_service_1.ChatsService,
        presence_service_1.PresenceService,
        users_service_1.UsersService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map