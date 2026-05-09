import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Chat } from './entities/chat.entity';
import { ChatMember } from './entities/chat-member.entity';
import { Message } from './entities/message.entity';

@Injectable()
export class ChatsService {
  constructor(
    @InjectRepository(Chat) private chatRepo: Repository<Chat>,
    @InjectRepository(ChatMember) private memberRepo: Repository<ChatMember>,
    @InjectRepository(Message) private messageRepo: Repository<Message>,
  ) {}

  async getUserChats(userId: string): Promise<Chat[]> {
    const memberships = await this.memberRepo.find({
      where: { userId },
      relations: ['chat', 'chat.members', 'chat.members.user'],
    });
    return memberships.map((m) => m.chat);
  }

  async createDirectChat(userId: string, targetUserId: string): Promise<Chat> {
    // Check if direct chat already exists
    const existing = await this.findDirectChat(userId, targetUserId);
    if (existing) return existing;

    const chat = this.chatRepo.create({ type: 'direct' });
    const saved = await this.chatRepo.save(chat);

    await this.memberRepo.save([
      this.memberRepo.create({ chatId: saved.id, userId, role: 'owner' }),
      this.memberRepo.create({ chatId: saved.id, userId: targetUserId, role: 'member' }),
    ]);

    return saved;
  }

  async createGroupChat(userId: string, name: string, memberIds: string[]): Promise<Chat> {
    const chat = this.chatRepo.create({ type: 'group', name });
    const saved = await this.chatRepo.save(chat);

    const members = [userId, ...memberIds.filter((id) => id !== userId)];
    await this.memberRepo.save(
      members.map((id, idx) =>
        this.memberRepo.create({
          chatId: saved.id,
          userId: id,
          role: idx === 0 ? 'owner' : 'member',
        }),
      ),
    );

    return saved;
  }

  async getChat(chatId: string, userId: string): Promise<Chat> {
    await this.assertMember(chatId, userId);
    const chat = await this.chatRepo.findOne({
      where: { id: chatId },
      relations: ['members', 'members.user'],
    });
    if (!chat) throw new NotFoundException('Chat not found');
    return chat;
  }

  async getMessages(
    chatId: string,
    userId: string,
    cursor?: string,
    limit = 50,
  ): Promise<Message[]> {
    await this.assertMember(chatId, userId);

    const where: any = { chatId };
    if (cursor) {
      where.createdAt = LessThan(new Date(cursor));
    }

    return this.messageRepo.find({
      where,
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['sender'],
    });
  }

  async saveMessage(
    chatId: string,
    senderId: string,
    content: string,
    type: Message['type'] = 'text',
    replyToId?: string,
  ): Promise<Message> {
    await this.assertMember(chatId, senderId);

    const message = this.messageRepo.create({
      chatId,
      senderId,
      content,
      type,
      replyToId,
    });
    const saved = await this.messageRepo.save(message);

    return this.messageRepo.findOne({
      where: { id: saved.id },
      relations: ['sender'],
    });
  }

  async getMembers(chatId: string, userId: string) {
    await this.assertMember(chatId, userId);
    return this.memberRepo.find({
      where: { chatId },
      relations: ['user'],
    });
  }

  async isMember(chatId: string, userId: string): Promise<boolean> {
    const member = await this.memberRepo.findOne({ where: { chatId, userId } });
    return !!member;
  }

  private async assertMember(chatId: string, userId: string): Promise<void> {
    const ok = await this.isMember(chatId, userId);
    if (!ok) throw new ForbiddenException('Not a member of this chat');
  }

  private async findDirectChat(userId: string, targetUserId: string): Promise<Chat | null> {
    const result = await this.chatRepo
      .createQueryBuilder('chat')
      .innerJoin('chat.members', 'm1', 'm1.userId = :userId', { userId })
      .innerJoin('chat.members', 'm2', 'm2.userId = :targetUserId', { targetUserId })
      .where('chat.type = :type', { type: 'direct' })
      .getOne();
    return result;
  }
}
