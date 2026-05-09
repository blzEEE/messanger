"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const chat_entity_1 = require("./entities/chat.entity");
const chat_member_entity_1 = require("./entities/chat-member.entity");
const message_entity_1 = require("./entities/message.entity");
let ChatsService = class ChatsService {
    constructor(chatRepo, memberRepo, messageRepo) {
        this.chatRepo = chatRepo;
        this.memberRepo = memberRepo;
        this.messageRepo = messageRepo;
    }
    async getUserChats(userId) {
        const memberships = await this.memberRepo.find({
            where: { userId },
            relations: ['chat', 'chat.members', 'chat.members.user'],
        });
        return memberships.map((m) => m.chat);
    }
    async createDirectChat(userId, targetUserId) {
        const existing = await this.findDirectChat(userId, targetUserId);
        if (existing)
            return existing;
        const chat = this.chatRepo.create({ type: 'direct' });
        const saved = await this.chatRepo.save(chat);
        await this.memberRepo.save([
            this.memberRepo.create({ chatId: saved.id, userId, role: 'owner' }),
            this.memberRepo.create({ chatId: saved.id, userId: targetUserId, role: 'member' }),
        ]);
        return saved;
    }
    async createGroupChat(userId, name, memberIds) {
        const chat = this.chatRepo.create({ type: 'group', name });
        const saved = await this.chatRepo.save(chat);
        const members = [userId, ...memberIds.filter((id) => id !== userId)];
        await this.memberRepo.save(members.map((id, idx) => this.memberRepo.create({
            chatId: saved.id,
            userId: id,
            role: idx === 0 ? 'owner' : 'member',
        })));
        return saved;
    }
    async getChat(chatId, userId) {
        await this.assertMember(chatId, userId);
        const chat = await this.chatRepo.findOne({
            where: { id: chatId },
            relations: ['members', 'members.user'],
        });
        if (!chat)
            throw new common_1.NotFoundException('Chat not found');
        return chat;
    }
    async getMessages(chatId, userId, cursor, limit = 50) {
        await this.assertMember(chatId, userId);
        const where = { chatId };
        if (cursor) {
            where.createdAt = (0, typeorm_2.LessThan)(new Date(cursor));
        }
        return this.messageRepo.find({
            where,
            order: { createdAt: 'DESC' },
            take: limit,
            relations: ['sender'],
        });
    }
    async saveMessage(chatId, senderId, content, type = 'text', replyToId) {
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
    async getMembers(chatId, userId) {
        await this.assertMember(chatId, userId);
        return this.memberRepo.find({
            where: { chatId },
            relations: ['user'],
        });
    }
    async isMember(chatId, userId) {
        const member = await this.memberRepo.findOne({ where: { chatId, userId } });
        return !!member;
    }
    async assertMember(chatId, userId) {
        const ok = await this.isMember(chatId, userId);
        if (!ok)
            throw new common_1.ForbiddenException('Not a member of this chat');
    }
    async findDirectChat(userId, targetUserId) {
        const result = await this.chatRepo
            .createQueryBuilder('chat')
            .innerJoin('chat.members', 'm1', 'm1.userId = :userId', { userId })
            .innerJoin('chat.members', 'm2', 'm2.userId = :targetUserId', { targetUserId })
            .where('chat.type = :type', { type: 'direct' })
            .getOne();
        return result;
    }
};
exports.ChatsService = ChatsService;
exports.ChatsService = ChatsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(chat_entity_1.Chat)),
    __param(1, (0, typeorm_1.InjectRepository)(chat_member_entity_1.ChatMember)),
    __param(2, (0, typeorm_1.InjectRepository)(message_entity_1.Message)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ChatsService);
//# sourceMappingURL=chats.service.js.map