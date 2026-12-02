import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AuthUser, JwtPayload } from './auth-user.js';

// Runs before the route handler. Lets the request through only if it carries
// a valid token:  Authorization: Bearer <token>
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  
async canActivate(context: ExecutionContext): Promise<boolean> {
  const request = context
    .switchToHttp()
    .getRequest<Request & { user?: AuthUser }>();

  // 1. Read Authorization header
  const authHeader = request.headers.authorization;

  // 2. Check Bearer token format
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedException('Missing or invalid token');
  }

  // 3. Extract token
  const token = authHeader.substring(7);

  // 4. Verify JWT signature and expiration
  let payload: JwtPayload;

  try {
    payload = await this.jwt.verifyAsync<JwtPayload>(token);
  } catch {
    throw new UnauthorizedException('Invalid or expired token');
  }

  // 5. Attach authenticated user to request
  request.user = {
    id: payload.sub,
    email: payload.email,
    role: payload.role,
  };

  // 6. Allow request
  return true;
}

}
