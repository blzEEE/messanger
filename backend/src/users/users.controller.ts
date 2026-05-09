import { Controller, Get, Patch, Param, Body, UseGuards, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: User) {
    return this.usersService.sanitize(user);
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: User,
    @Body() body: { username?: string; avatarUrl?: string },
  ) {
    const updated = await this.usersService.updateProfile(user.id, body);
    return this.usersService.sanitize(updated);
  }

  @Get('search')
  async search(@Query('q') q: string) {
    const users = await this.usersService.search(q || '');
    return users.map((u) => this.usersService.sanitize(u));
  }

  @Get(':id')
  async getUser(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    return this.usersService.sanitize(user);
  }
}
