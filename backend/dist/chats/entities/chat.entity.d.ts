import { ChatMember } from './chat-member.entity';
import { Message } from './message.entity';
export declare class Chat {
    id: string;
    type: 'direct' | 'group';
    name: string;
    avatarUrl: string;
    createdAt: Date;
    members: ChatMember[];
    messages: Message[];
}
