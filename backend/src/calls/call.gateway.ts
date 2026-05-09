import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { UseGuards, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { WsAuthGuard } from '../auth/guards/ws-auth.guard';
import { PresenceService } from '../presence/presence.service';

interface ActiveCall {
  callId: string;
  callerId: string;
  targetUserId: string;
  callType: 'audio' | 'video';
  status: 'pending' | 'active' | 'ended';
}

@WebSocketGateway({ cors: true, namespace: '/' })
export class CallGateway {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(CallGateway.name);
  private activeCalls = new Map<string, ActiveCall>();

  constructor(private presenceService: PresenceService) {}

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('call:initiate')
  async handleInitiate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetUserId: string; callType: 'audio' | 'video' },
  ) {
    const caller = client.data.user;
    const callId = uuidv4();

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

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('call:accept')
  async handleAccept(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callId: string },
  ) {
    const call = this.activeCalls.get(data.callId);
    if (!call) return;

    call.status = 'active';

    const callerSocketId = await this.presenceService.getSocketId(call.callerId);
    if (callerSocketId) {
      this.server.to(callerSocketId).emit('call:accepted', { callId: data.callId });
    }
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('call:decline')
  async handleDecline(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callId: string },
  ) {
    const call = this.activeCalls.get(data.callId);
    if (!call) return;

    call.status = 'ended';
    this.activeCalls.delete(data.callId);

    const callerSocketId = await this.presenceService.getSocketId(call.callerId);
    if (callerSocketId) {
      this.server.to(callerSocketId).emit('call:declined', { callId: data.callId });
    }
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('call:end')
  async handleEnd(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callId: string },
  ) {
    const call = this.activeCalls.get(data.callId);
    if (!call) return;

    call.status = 'ended';
    this.activeCalls.delete(data.callId);

    const otherUserId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
    const otherSocketId = await this.presenceService.getSocketId(otherUserId);
    if (otherSocketId) {
      this.server.to(otherSocketId).emit('call:ended', { callId: data.callId });
    }
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('call:offer')
  async handleOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callId: string; sdp: RTCSessionDescriptionInit },
  ) {
    const call = this.activeCalls.get(data.callId);
    if (!call) return;

    const targetId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
    const targetSocketId = await this.presenceService.getSocketId(targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('call:offer', { callId: data.callId, sdp: data.sdp });
    }
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('call:answer')
  async handleAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callId: string; sdp: RTCSessionDescriptionInit },
  ) {
    const call = this.activeCalls.get(data.callId);
    if (!call) return;

    const targetId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
    const targetSocketId = await this.presenceService.getSocketId(targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('call:answer', { callId: data.callId, sdp: data.sdp });
    }
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('call:ice')
  async handleIce(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { callId: string; candidate: RTCIceCandidateInit },
  ) {
    const call = this.activeCalls.get(data.callId);
    if (!call) return;

    const targetId = call.callerId === client.data.user.id ? call.targetUserId : call.callerId;
    const targetSocketId = await this.presenceService.getSocketId(targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('call:ice', {
        callId: data.callId,
        candidate: data.candidate,
      });
    }
  }
}
