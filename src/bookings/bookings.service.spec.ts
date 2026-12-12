import { Test } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { aBooking, anEvent, dara } from '../testing/fixtures.js';
import { Prisma } from '../generated/prisma/client.js';

// Unit tests: the real BookingsService with a fake PrismaService.
// They run in milliseconds and need no database.
describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = createPrismaMock();
    // The same dependency injection as the app, but PrismaService is replaced
    const moduleRef = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(BookingsService);
  });

  describe('create', () => {
    // A finished example: arrange (what the fake database returns), act (call the
    // service), assert (what the service asked the database to do)
    it('adds the seats only if they still fit, then saves the booking for the logged-in user', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 27 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockResolvedValue(aBooking());

      await service.create(2, { seats: 2 }, dara);

      expect(prisma.event.updateMany).toHaveBeenCalledWith({
        where: { id: 2, booked: { lte: 28 } }, // 30 - 2
        data: { booked: { increment: 2 } },
      });
      expect(prisma.booking.create).toHaveBeenCalledWith({
        data: { seats: 2, eventId: 2, userId: dara.id },
      });
    });

    // A second example: an error, and a check that nothing was written
    it('throws 404 when the event does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(null);
      await expect(service.findOne(999, dara)).rejects.toThrow(
        new NotFoundException('Booking 999 not found'),
      );
      expect(prisma.event.updateMany).not.toHaveBeenCalled();
      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    // TODO A1: write these tests (replace it.todo with it)
    it('409 with the number of seats left when the update changed no row', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 29 }),
      );

      prisma.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        new ConflictException(`Only 1 seat(s) left`),
      );
    });
    it('never says a negative number of seats is left', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 32 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 0 });
      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        new ConflictException(`Only 0 seat(s) left`),
      );
    });
    it('turns the unique constraint error (P2002) into 409 "already booked"', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 27 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: 'test',
        }),
      );
      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        new ConflictException('You have already booked this event'),
      );
    });
    it('lets other database errors through unchanged (they become a 500)', async () => {
      const errorSpy = vi
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => {});
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 27 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Some other error', {
          code: 'P2003',
          clientVersion: 'test',
        }),
      );
      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        new InternalServerErrorException('Could not create booking'),
      );
    });
  });

  describe('findOne and remove', () => {
    // TODO A2
    it('returns my own booking', async () => {
      prisma.booking.findUnique.mockResolvedValue(
        aBooking({ userId: dara.id }),
      );

      const booking = await service.findOne(1, dara);
      expect(booking.userId).toBe(dara.id);
    });
    it('403 for someone else’s booking, 404 for a missing one', async () => {
      prisma.booking.findUnique.mockResolvedValue(aBooking({ userId: 999 }));
      await expect(service.findOne(1, dara)).rejects.toThrow(
        new ForbiddenException('This is not your booking'),
      );
      prisma.booking.findUnique.mockResolvedValue(null);
      await expect(service.findOne(1, dara)).rejects.toThrow(
        new NotFoundException('Booking 1 not found'),
      );
    });
    it('remove deletes the booking and gives the seats back, in one transaction', async () => {
      prisma.booking.delete.mockImplementation((args) => args);
      prisma.event.update.mockImplementation((args) => args);
      prisma.booking.findUnique.mockResolvedValue(
        aBooking({ userId: dara.id, eventId: 2, seats: 3 }),
      );
      await service.remove(1, dara);
      expect(prisma.$transaction).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            where: { id: 1 },
          }),
          expect.objectContaining({
            where: { id: 2 },
            data: { booked: { decrement: 3 } },
          }),
        ]),
      );
    });
  });
});
