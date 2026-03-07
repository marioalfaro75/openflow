import { describe, it, expect } from 'vitest';
import { signAccessToken, signRefreshToken, verifyToken, generateKeyPair, type TokenPayload } from './jwt.js';

describe('JWT', () => {
  it('generates a key pair', async () => {
    const keys = await generateKeyPair();
    expect(keys.privateKey).toContain('BEGIN PRIVATE KEY');
    expect(keys.publicKey).toContain('BEGIN PUBLIC KEY');
  });

  it('signs and verifies access token', async () => {
    const payload: TokenPayload = {
      sub: 'user-123',
      tenantId: 'tenant-456',
      email: 'test@openflow.dev',
      roles: ['admin'],
      sessionId: 'session-789',
    };

    const token = await signAccessToken(payload);
    expect(typeof token).toBe('string');

    const verified = await verifyToken(token);
    expect(verified.sub).toBe('user-123');
    expect(verified.tenantId).toBe('tenant-456');
    expect(verified.email).toBe('test@openflow.dev');
    expect(verified.roles).toEqual(['admin']);
    expect(verified.sessionId).toBe('session-789');
  });

  it('signs and verifies refresh token', async () => {
    const token = await signRefreshToken({ sub: 'user-123', sessionId: 'session-789' });
    expect(typeof token).toBe('string');

    const verified = await verifyToken(token);
    expect(verified.sub).toBe('user-123');
    expect(verified.sessionId).toBe('session-789');
  });

  it('rejects tampered tokens', async () => {
    const token = await signAccessToken({
      sub: 'user-123',
      tenantId: 'tenant-456',
      email: 'test@openflow.dev',
      roles: ['admin'],
      sessionId: 'session-789',
    });

    await expect(verifyToken(token + 'tampered')).rejects.toThrow();
  });
});
