import {
  Controller, Get, Post, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { ChatsService } from './chats.service';

@Controller('chats')
@UseGuards(JwtAuthGuard)
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Get()
  getChats(@CurrentUser() user: User) {
    return this.chatsService.getUserChats(user.id);
  }

  @Post()
  createChat(
    @CurrentUser() user: User,
    @Body() body: { type: 'direct' | 'group'; targetUserId?: string; name?: string; memberIds?: string[] },
  ) {
    if (body.type === 'direct') {
      return this.chatsService.createDirectChat(user.id, body.targetUserId);
    }
    return this.chatsService.createGroupChat(user.id, body.name, body.memberIds || []);
  }

  @Get(':id')
  getChat(@Param('id') id: string, @CurrentUser() user: User) {
    return this.chatsService.getChat(id, user.id);
  }

  @Get(':id/messages')
  getMessages(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.chatsService.getMessages(id, user.id, cursor, limit ? +limit : 50);
  }

  @Get(':id/members')
  getMembers(@Param('id') id: string, @CurrentUser() user: User) {
    return this.chatsService.getMembers(id, user.id);
  }
}
