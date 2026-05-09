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
var CallGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CallGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const common_1 = require("@nestjs/common");
const socket_io_1 = require("socket.io");
const uuid_1 = require("uuid");
const ws_auth_guard_1 = require("../auth/guards/ws-auth.guard");
const presence_service_1 = require("../presence/presence.service");
let CallGateway = CallGateway_1 = class CallGateway {
    constructor(presenceService) {
        this.presenceService = presenceService;
        this.logger = new common_1.Logger(CallGateway_1.name);
        this.activeCalls = new Map();
    }
    async handleInitiate(client, data) {
        const caller = client.data.user;
        const callId = (0, uuid_1.v4)();
        this.activeCalls.set(callId, {
            callId,
            callerId: caller.id,
            targetUserId: data.targetUserId,
            callType: data.callType,
            status: 'pending',
        });
        const targetSocketId = await this.presenceService.getSocketId(data.targetUserId);
        if (!targetSocketId) {
            client.emit('call:error', { callId, message: 'User is offline' });
            return;
        }
        this.server.to(targetSocketId).emit('call:incoming', {
            callId,
            callerId: caller.id,
            callerUsername: caller.username,
            callerAvatarUrl: caller.avatarUrl,
            callType: data.callType,
        });
        client.emit('call:initiated', { callId });
    }
    async handleAccept(client, data) {
        const call = this.activeCalls.get(data.callId);
        if (!call)
            return;
        call.status = 'active';
        const callerSocketId = await this.presenceService.getSocketId(call.callerId);
        if (callerSocketId) {
            this.server.to(callerSocketId).emit('call:accepted', { callId: data.callId });
        }
    }
    async handleDecline(client, data) {
        const call = this.activeCalls.get(data.callId);
        if (!call)
            return;
        call.status = 'ended';
        this.activeCalls.delete(data.callId);
        const callerSocketId = await this.presenceService.getSocketId(call.callerId);
        if (callerSocketId) {
            this.server.to(callerSocketId).emit('call:declined', { callId: data.callId });
        }
    }
    async handleEnd(client, data) {
        const call = this.activeCalls.get(data.callId);
        if (!call)
            return;
        call.status = 'ended';
        this.activeCalls.delete(data.callId);
        const otherUserId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
        const otherSocketId = await this.presenceService.getSocketId(otherUserId);
        if (otherSocketId) {
            this.server.to(otherSocketId).emit('call:ended', { callId: data.callId });
        }
    }
    async handleOffer(client, data) {
        const call = this.activeCalls.get(data.callId);
        if (!call)
            return;
        const targetId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
        const targetSocketId = await this.presenceService.getSocketId(targetId);
        if (targetSocketId) {
            this.server.to(targetSocketId).emit('call:offer', { callId: data.callId, sdp: data.sdp });
        }
    }
    async handleAnswer(client, data) {
        const call = this.activeCalls.get(data.callId);
        if (!call)
            return;
        const targetId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
        const targetSocketId = await this.presenceService.getSocketId(targetId);
        if (targetSocketId) {
            this.server.to(targetSocketId).emit('call:answer', { callId: data.callId, sdp: data.sdp });
        }
    }
    async handleIce(client, data) {
        const call = this.activeCalls.get(data.callId);
        if (!call)
            return;
        const targetId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
        const targetSocketId = await this.presenceService.getSocketId(targetId);
        if (targetSocketId) {
            this.server.to(targetSocketId).emit('call:ice', {
                callId: data.callId,
                candidate: data.candidate,
            });
        }
    }
};
exports.CallGateway = CallGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], CallGateway.prototype, "server", void 0);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('call:initiate'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], CallGateway.prototype, "handleInitiate", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('call:accept'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], CallGateway.prototype, "handleAccept", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('call:decline'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], CallGateway.prototype, "handleDecline", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('call:end'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], CallGateway.prototype, "handleEnd", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('call:offer'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], CallGateway.prototype, "handleOffer", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('call:answer'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], CallGateway.prototype, "handleAnswer", null);
__decorate([
    (0, common_1.UseGuards)(ws_auth_guard_1.WsAuthGuard),
    (0, websockets_1.SubscribeMessage)('call:ice'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], CallGateway.prototype, "handleIce", null);
exports.CallGateway = CallGateway = CallGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({ cors: true, namespace: '/' }),
    __metadata("design:paramtypes", [presence_service_1.PresenceService])
], CallGateway);
//# sourceMappingURL=call.gateway.js.map