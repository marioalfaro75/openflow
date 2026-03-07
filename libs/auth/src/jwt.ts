import { SignJWT, jwtVerify, generateKeyPair as joseGenerateKeyPair, exportPKCS8, exportSPKI, importPKCS8, importSPKI, type CryptoKey } from 'jose';
import * as fs from 'node:fs';

const ALG = 'RS256';
const ISSUER = process.env.JWT_ISSUER || 'openflow';
const AUDIENCE = process.env.JWT_AUDIENCE || 'openflow';

export interface TokenPayload {
  sub: string;
  tenantId: string;
  email: string;
  roles: string[];
  sessionId: string;
}

let privateKey: CryptoKey | null = null;
let publicKey: CryptoKey | null = null;

async function getPrivateKey(): Promise<CryptoKey> {
  if (privateKey) return privateKey;
  const keyPath = process.env.JWT_PRIVATE_KEY_PATH;
  if (keyPath && fs.existsSync(keyPath)) {
    const pem = fs.readFileSync(keyPath, 'utf-8');
    privateKey = await importPKCS8(pem, ALG) as CryptoKey;
  } else {
    const keys = await generateKeyPair();
    privateKey = await importPKCS8(keys.privateKey, ALG) as CryptoKey;
    publicKey = await importSPKI(keys.publicKey, ALG) as CryptoKey;
  }
  return privateKey;
}

async function getPublicKey(): Promise<CryptoKey> {
  if (publicKey) return publicKey;
  const keyPath = process.env.JWT_PUBLIC_KEY_PATH;
  if (keyPath && fs.existsSync(keyPath)) {
    const pem = fs.readFileSync(keyPath, 'utf-8');
    publicKey = await importSPKI(pem, ALG) as CryptoKey;
  } else {
    await getPrivateKey(); // This also sets publicKey
  }
  return publicKey!;
}

export async function generateKeyPair(): Promise<{ privateKey: string; publicKey: string }> {
  const { privateKey: priv, publicKey: pub } = await joseGenerateKeyPair(ALG, { extractable: true });
  const privatePem = await exportPKCS8(priv);
  const publicPem = await exportSPKI(pub);
  return { privateKey: privatePem, publicKey: publicPem };
}

export async function signAccessToken(payload: TokenPayload): Promise<string> {
  const key = await getPrivateKey();
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime('15m')
    .setSubject(payload.sub)
    .sign(key);
}

export async function signRefreshToken(payload: Pick<TokenPayload, 'sub' | 'sessionId'>): Promise<string> {
  const key = await getPrivateKey();
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime('7d')
    .setSubject(payload.sub)
    .sign(key);
}

export async function verifyToken(token: string): Promise<TokenPayload> {
  const key = await getPublicKey();
  const { payload } = await jwtVerify(token, key, {
    issuer: ISSUER,
    audience: AUDIENCE,
  });
  return payload as unknown as TokenPayload;
}
