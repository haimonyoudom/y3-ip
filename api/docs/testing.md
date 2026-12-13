# Testing 
- before we dicussing about this test doesn't make sense at all 
```TS
 it('turns the unique constraint error (P2002) into 409 "already booked"',async () => {
      prisma.event.findUnique.mockResolvedValue(anEvent({ capacity: 30, booked: 27 }));
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockRejectedValue(new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: 'test',
      }));
      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        new ConflictException(`You have already booked this event`),
      );
    }
```
with this function of bookings.service.ts

```TS 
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
```
with this code we not checking whether user already booked this event yet. 

**new version of booking.service.ts**
im adding try catch to check whether it have dupicate row it return P2002
```TS
private async book(
  eventId: number,
  dto: CreateBookingDto,
  user: AuthUser,
): Promise<Booking> {
  try {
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
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      throw new ConflictException('You have already booked this event');
    }
    throw e;
  }
}
``` 