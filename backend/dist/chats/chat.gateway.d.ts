import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatsService } from './chats.service';
import { PresenceService } from '../presence/presence.service';
import { UsersService } from '../users/users.service';
export declare class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private chatsService;
    private presenceService;
    private usersService;
    server: Server;
    private readonly logger;
    constructor(chatsService: ChatsService, presenceService: PresenceService, usersService: UsersService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): Promise<void>;
    handleMessage(client: Socket, data: {
        chatId: string;
        content: string;
        type?: string;
        replyToId?: string;
    }): Promise<void>;
    handleRead(client: Socket, data: {
        chatId: string;
        messageId: string;
    }): Promise<void>;
    handleTypingStart(client: Socket, data: {
        chatId: string;
    }): Promise<void>;
    handleTypingStop(client: Socket, data: {
        chatId: string;
    }): Promise<void>;
    handleJoinChat(client: Socket, data: {
        chatId: string;
    }): Promise<void>;
}
