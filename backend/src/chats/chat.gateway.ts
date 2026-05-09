import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { UseGuards, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { WsAuthGuard } from '../auth/guards/ws-auth.guard';
import { ChatsService } from './chats.service';
import { PresenceService } from '../presence/presence.service';
import { UsersService } from '../users/users.service';

@WebSocketGateway({ cors: true, namespace: '/' })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private chatsService: ChatsService,
    private presenceService: PresenceService,
    private usersService: UsersService,
  ) {}

  async handleConnection(client: Socket) {
    const token = client.handshake?.auth?.token;
    if (!token) {
      client.disconnect();
      return;
    }

    try {
      const payload = JSON.parse(
        Buffer.from(token.split('.')[1], 'base64').toString(),
      );
      const user = await this.usersService.findById(payload.sub);
      client.data.user = user;

      await this.presenceService.setOnline(user.id, client.id);
      await this.usersService.setOnlineStatus(user.id, true);

      // Join all user's chats as socket rooms
      const chats = await this.chatsService.getUserChats(user.id);
      for (const chat of chats) {
        client.join(`chat:${chat.id}`);
      }

      this.server.emit('presence:online', { userId: user.id });
      this.logger.log(`User ${user.id} connected`);
    } catch {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const user = client.data?.user;
    if (!user) return;

    await this.presenceService.setOffline(user.id);
    await this.usersService.setOnlineStatus(user.id, false);

    const lastSeenAt = new Date().toISOString();
    this.server.emit('presence:offline', { userId: user.id, lastSeenAt });
    this.logger.log(`User ${user.id} disconnected`);
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('message:send')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string; content: string; type?: string; replyToId?: string },
  ) {
    const user = client.data.user;
    const message = await this.chatsService.saveMessage(
      data.chatId,
      user.id,
      data.content,
      (data.type as any) || 'text',
      data.replyToId,
    );

    this.server.to(`chat:${data.chatId}`).emit('message:new', message);
    client.emit('message:delivered', { messageId: message.id });
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('message:read')
  async handleRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string; messageId: string },
  ) {
    // Broadcast read status to chat room
    this.server
      .to(`chat:${data.chatId}`)
      .emit('message:read', { messageId: data.messageId, userId: client.data.user.id });
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('typing:start')
  async handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const user = client.data.user;
    await this.presenceService.setTyping(user.id, data.chatId);
    client.to(`chat:${data.chatId}`).emit('typing:update', {
      chatId: data.chatId,
      userId: user.id,
      isTyping: true,
    });
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('typing:stop')
  async handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const user = client.data.user;
    await this.presenceService.clearTyping(user.id, data.chatId);
    client.to(`chat:${data.chatId}`).emit('typing:update', {
      chatId: data.chatId,
      userId: user.id,
      isTyping: false,
    });
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('chat:join')
  async handleJoinChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const user = client.data.user;
    const isMember = await this.chatsService.isMember(data.chatId, user.id);
    if (isMember) {
      client.join(`chat:${data.chatId}`);
    }
  }
}
