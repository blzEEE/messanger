import {
  Entity, PrimaryColumn, Column, CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Chat } from './chat.entity';
import { User } from '../../users/entities/user.entity';

@Entity('chat_members')
export class ChatMember {
  @PrimaryColumn({ name: 'chat_id' })
  chatId: string;

  @PrimaryColumn({ name: 'user_id' })
  userId: string;

  @Column({ type: 'enum', enum: ['owner', 'admin', 'member'], default: 'member' })
  role: 'owner' | 'admin' | 'member';

  @CreateDateColumn({ name: 'joined_at', type: 'timestamptz' })
  joinedAt: Date;

  @ManyToOne(() => Chat, (chat) => chat.members)
  @JoinColumn({ name: 'chat_id' })
  chat: Chat;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
