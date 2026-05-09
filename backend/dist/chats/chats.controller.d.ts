import { User } from '../users/entities/user.entity';
import { ChatsService } from './chats.service';
export declare class ChatsController {
    private readonly chatsService;
    constructor(chatsService: ChatsService);
    getChats(user: User): Promise<import("./entities/chat.entity").Chat[]>;
    createChat(user: User, body: {
        type: 'direct' | 'group';
        targetUserId?: string;
        name?: string;
        memberIds?: string[];
    }): Promise<import("./entities/chat.entity").Chat>;
    getChat(id: string, user: User): Promise<import("./entities/chat.entity").Chat>;
    getMessages(id: string, user: User, cursor?: string, limit?: string): Promise<import("./entities/message.entity").Message[]>;
    getMembers(id: string, user: User): Promise<import("./entities/chat-member.entity").ChatMember[]>;
}
