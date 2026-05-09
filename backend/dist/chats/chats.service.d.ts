import { Repository } from 'typeorm';
import { Chat } from './entities/chat.entity';
import { ChatMember } from './entities/chat-member.entity';
import { Message } from './entities/message.entity';
export declare class ChatsService {
    private chatRepo;
    private memberRepo;
    private messageRepo;
    constructor(chatRepo: Repository<Chat>, memberRepo: Repository<ChatMember>, messageRepo: Repository<Message>);
    getUserChats(userId: string): Promise<Chat[]>;
    createDirectChat(userId: string, targetUserId: string): Promise<Chat>;
    createGroupChat(userId: string, name: string, memberIds: string[]): Promise<Chat>;
    getChat(chatId: string, userId: string): Promise<Chat>;
    getMessages(chatId: string, userId: string, cursor?: string, limit?: number): Promise<Message[]>;
    saveMessage(chatId: string, senderId: string, content: string, type?: Message['type'], replyToId?: string): Promise<Message>;
    getMembers(chatId: string, userId: string): Promise<ChatMember[]>;
    isMember(chatId: string, userId: string): Promise<boolean>;
    private assertMember;
    private findDirectChat;
}
