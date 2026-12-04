import type { JwtModuleOptions } from '@nestjs/jwt';

// Falls back to a default so the app also starts when someone forgot the .env file
export function jwtOptions(env: NodeJS.ProcessEnv = process.env) {
  const secret = env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not set');
  }
  if (secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }

  return {
    secret,
    signOptions: { expiresIn: '1h' as const },
  };
}
