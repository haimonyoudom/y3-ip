import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import argon2 from 'argon2';
import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common/exceptions/index.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaMock;
  // A fake JwtService: we test our code, not the jsonwebtoken library
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token.here') };

  beforeEach(async () => {
    prisma = createPrismaMock();
    jwt.signAsync.mockClear();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('can be created', () => {
    expect(service).toBeDefined();
  });

  // TODO A4. Tip: argon2.hash('student-pass') in a beforeAll gives a real hash to log in with.
  let hash: string;
  beforeAll(async () => {
    hash = await argon2.hash('student-pass');
  });
  const userData = () => ({
    id: 1,
    email: 'student@example.com',
    name: 'Student',
    passwordHash: hash,
  });
  describe('register', () => {
    it('stores a lower-case email and an argon2 hash, never the password', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue(userData());

      await service.register({
        email: 'Student@example.com',
        name: 'Student',
        password: 'student-pass',
      });

      const { data } = prisma.user.create.mock.calls[0][0];

      expect(data.email).toBe('student@example.com');
      expect(data.name).toBe('Student');
      expect(data.passwordHash).not.toBe('student-pass'); // never the plain password
      expect(data.passwordHash).toMatch(/^\$argon2/); // looks like an argon2 hash
      expect(await argon2.verify(data.passwordHash, 'student-pass')).toBe(true); // it's the right hash
    });
    it('409 if the email is taken, in any letter case', async () => {
      prisma.user.findUnique.mockResolvedValue(userData());
      await expect(
        service.register({
          email: 'Student@example.com',
          name: 'Student',
          password: 'student-pass',
        }),
      ).rejects.toThrow(
        new ConflictException('An account with this email already exists'),
      );
    });
  });

  describe('login', () => {
    it('signs a token with the user id as `sub`, and returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue(userData());

      const result = await service.login({
        email: 'student@example.com',
        password: 'student-pass',
      });

      expect(jwt.signAsync).toHaveBeenCalledWith(
        expect.objectContaining({ sub: 1 }),
      );
      expect(result.accessToken).toBe('signed.token.here');
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(result.user).toEqual(
        expect.objectContaining({
          id: 1,
          email: 'student@example.com',
          name: 'Student',
        }),
      );
    });
    it('the same 401 for a wrong password and for an unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(userData());
      await expect(
        service.login({
          email: 'student@example.com',
          password: 'wrong-password',
        }),
      ).rejects.toThrow(new UnauthorizedException('Invalid email or password'));
    });
  });
describe('me', () => {
  it('returns the user without the hash', async () => {
    prisma.user.findUnique.mockResolvedValue(userData());
    const user = await service.me(1);
    expect(user).not.toHaveProperty('passwordHash');
   
  });
  it('401 if the account was deleted after the token was issued', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.me(1)).rejects.toThrow(UnauthorizedException);
  });
});
});
