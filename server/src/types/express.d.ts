import type { TokenPayload } from '../utils/token.js';

declare global {
  namespace Express {
    interface Request {
      auth?: TokenPayload;
      requestId: string;
      user?: { userId: string; email: string; role: TokenPayload['role'] };
    }
  }
}

export {};
