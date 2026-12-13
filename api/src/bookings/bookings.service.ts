import {
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, type Booking } from '../generated/prisma/client.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import type { AuthUser } from '../auth/auth-user.js';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger();
  constructor(private readonly prisma: PrismaService) {}

  findMine(user: AuthUser): Promise<Booking[]> {
    return this.prisma.booking.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number, user: AuthUser): Promise<Booking> {
    return this.findOwned(id, user);
  }

  // Two writes that must succeed or fail together, so they run in one transaction.
  async create(
    eventId: number,
    dto: CreateBookingDto,
    user: AuthUser,
  ): Promise<Booking> {
    // TODO C2: a second booking by the same student for the same event is
    // 409 "You already booked this event" (see the tests in test/api.e2e-spec.ts)
    try {
    return await this.book(eventId, dto, user);
    } catch (e) {
  if ((e as { code?: string })?.code === 'P2002') {
    throw new ConflictException('You have already booked this event');
  }
  if (e instanceof HttpException) throw e;
  this.logger.error('Booking failed', e instanceof Error ? e.stack : String(e));
  throw new InternalServerErrorException('Could not create booking');
}
  }


private async book(
  eventId: number,
  dto: CreateBookingDto,
  user: AuthUser,
): Promise<Booking> {
    return await this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) throw new NotFoundException(`Event ${eventId} not found`);

      const { count } = await tx.event.updateMany({
        where: { id: eventId, booked: { lte: event.capacity - dto.seats } },
        data: { booked: { increment: dto.seats } },
      });
      if (count === 0) {
        const left = event.capacity - event.booked;
        throw new ConflictException(`Only ${Math.max(0, left)} seat(s) left`);
      }

      return tx.booking.create({ data: { ...dto, eventId, userId: user.id } });
    });

}

  async remove(id: number, user: AuthUser): Promise<void> {
    const booking = await this.findOwned(id, user);
    // The array form of $transaction runs the queries in order, all or nothing
    await this.prisma.$transaction([
      this.prisma.booking.delete({ where: { id } }),
      this.prisma.event.update({
        where: { id: booking.eventId },
        data: { booked: { decrement: booking.seats } },
      }),
    ]);
  }

  // Logged in is not enough: it must be your own booking.
  // Without this check, GET /bookings/7 shows anyone booking 7 (an IDOR).
  private async findOwned(id: number, user: AuthUser): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);
    if (booking.userId !== user.id) {
      throw new ForbiddenException('This is not your booking');
    }
    return booking;
  }
}
