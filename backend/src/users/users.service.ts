import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async create(username: string, email: string, password: string): Promise<User> {
    const exists = await this.usersRepo.findOne({
      where: [{ email }, { username }],
    });
    if (exists) throw new ConflictException('User with this email or username already exists');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.usersRepo.create({ username, email, passwordHash });
    return this.usersRepo.save(user);
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { email } });
  }

  async updateProfile(id: string, updates: Partial<Pick<User, 'username' | 'avatarUrl'>>): Promise<User> {
    await this.usersRepo.update(id, updates);
    return this.findById(id);
  }

  async setOnlineStatus(id: string, isOnline: boolean): Promise<void> {
    await this.usersRepo.update(id, {
      isOnline,
      lastSeenAt: isOnline ? undefined : new Date(),
    });
  }

  async search(query: string): Promise<User[]> {
    return this.usersRepo.find({
      where: [
        { username: Like(`%${query}%`) },
        { email: Like(`%${query}%`) },
      ],
      take: 20,
    });
  }

  sanitize(user: User): Omit<User, 'passwordHash'> {
    const { passwordHash, ...safe } = user;
    return safe;
  }
}
