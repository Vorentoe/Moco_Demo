import type { Request } from 'express';

/** Tells visitors apart for usage limits. Railway puts the address in X-Real-IP; the socket is its proxy. */
export function visitorAddress(req: Request): string {
  return (req.get('x-real-ip') || req.socket.remoteAddress || 'unknown').slice(0, 64);
}
