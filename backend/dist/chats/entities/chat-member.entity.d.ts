import { Chat } from './chat.entity';
import { User } from '../../users/entities/user.entity';
export declare class ChatMember {
    chatId: string;
    userId: string;
    role: 'owner' | 'admin' | 'member';
    joinedAt: Date;
    chat: Chat;
    user: User;
}
