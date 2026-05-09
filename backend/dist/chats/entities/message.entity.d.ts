import { Chat } from './chat.entity';
import { User } from '../../users/entities/user.entity';
export declare class Message {
    id: string;
    chatId: string;
    senderId: string;
    type: 'text' | 'image' | 'audio' | 'video' | 'file';
    content: string;
    replyToId: string;
    createdAt: Date;
    chat: Chat;
    sender: User;
}
