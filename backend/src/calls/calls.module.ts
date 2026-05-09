import { Module } from '@nestjs/common';
import { CallGateway } from './call.gateway';
import { AuthModule } from '../auth/auth.module';
import { PresenceModule } from '../presence/presence.module';

@Module({
  imports: [AuthModule, PresenceModule],
  providers: [CallGateway],
})
export class CallsModule {}
