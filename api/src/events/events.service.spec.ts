import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from './events.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { anEvent, dara } from '../testing/fixtures.js';
import { CATEGORIES } from './event.entity.js';
import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common/exceptions/index.js';

describe('EventsService', () => {
  let service: EventsService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({
      providers: [EventsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(EventsService);
  });

  describe('findAll', () => {
    it('without filters: all events, soonest first', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll();
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { category: undefined },
        orderBy: { startsAt: 'asc' },
      });
    });

    // TODO A3
    it('search looks in the title and the location, ignoring case and spaces around it', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll({ search: '  Hello world  ' });
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { title: { contains: 'Hello world', mode: 'insensitive' } },
            { location: { contains: 'Hello world', mode: 'insensitive' } },
          ],
          category: undefined,
        },
        orderBy: { startsAt: 'asc' },
      });
    });
    it('an empty search is no search', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll({ search: '   ' });
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { category: undefined },
        orderBy: { startsAt: 'asc' },
      });
    });
  });

  // TODO A3
  it('create sets the organiser from the logged-in user', async () => {
    prisma.event.create.mockResolvedValue(anEvent());
    await service.create(
      {
        title: 'Test Event',
        location: 'Test Location',
        startsAt: '2026-11-04T13:30:00.000Z',
        category: CATEGORIES[0],
        capacity: 100,
      },
      dara,
    );
    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        title: 'Test Event',
        location: 'Test Location',
        startsAt: '2026-11-04T13:30:00.000Z',
        category: CATEGORIES[0],
        capacity: 100,
        organiserId: dara.id,
      },
    });
  });

  describe('update and remove: only the event’s own organiser', () => {
    // TODO A3
    it('the owner may update', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ organiserId: dara.id }),
      );
      prisma.event.update.mockResolvedValue(anEvent({ title: 'Updated' }));

      await service.update(2, { title: 'Updated' }, dara);
      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 2 },
        data: { title: 'Updated' },
      });
    });
    it('another organiser gets 403 and nothing is written', async () => {
      prisma.event.findUnique.mockResolvedValue(anEvent({ organiserId: 999 }));
      await expect(
        service.update(2, { title: 'Updated' }, dara),
      ).rejects.toThrow(
        new ForbiddenException(
          'Only the organiser of this event can change it',
        ),
      );
      expect(prisma.event.update).not.toHaveBeenCalled();
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });
    it('a missing event is 404 before any ownership check', async () => {
      prisma.event.findUnique.mockResolvedValue(null);
      await expect(
        service.update(2, { title: 'Updated' }, dara),
      ).rejects.toThrow(new NotFoundException('Event 2 not found'));
      expect(prisma.event.update).not.toHaveBeenCalled();
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });
    it('the owner may delete the event', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ organiserId: dara.id }),
      );
      prisma.event.delete.mockResolvedValue(anEvent({ id: 2 }));

      await service.remove(2, dara);

      expect(prisma.event.delete).toHaveBeenCalledWith({ where: { id: 2 } });
    });
  });
});
