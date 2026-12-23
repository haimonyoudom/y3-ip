import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { EventsModule } from './events/events.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { validateEnv } from './config/env.validation.js';
import { RealtimeModule } from './realtime/realtime.module.js';
import { SafeExceptionFilter } from './common/safe.exception.filter.js';
import { APP_FILTER } from '@nestjs/core/constants.js';

@Module({
  providers: [{ provide: APP_FILTER, useClass: SafeExceptionFilter }],
  imports: [
    // Reads .env, checks every value (validateEnv), and offers ConfigService everywhere
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    EventsModule,
    BookingsModule,
    // Week 12: WebSockets and scheduled jobs (@Cron)
    RealtimeModule,
    ScheduleModule.forRoot(),
  ],
})
export class AppModule {}
