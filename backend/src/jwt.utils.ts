import * as crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'baycunglely-secret-key-12345!';

/**
 * Encodes a buffer or string to base64url standard.
 */
export function base64url(str: string | Buffer): string {
  const buf = typeof str === 'string' ? Buffer.from(str) : str;
  return buf.toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

/**
 * Decodes base64url back to utf-8 string.
 */
export function base64urlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64').toString('utf8');
}

/**
 * Signs a payload as a JWT string. Defaults to 24 hours expiry.
 */
export function signJwt(payload: any, expiresInSeconds: number = 86400): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerStr = base64url(JSON.stringify(header));
  
  const payloadWithExp = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  };
  const payloadStr = base64url(JSON.stringify(payloadWithExp));
  
  const dataToSign = `${headerStr}.${payloadStr}`;
  const signature = crypto.createHmac('sha256', JWT_SECRET)
    .update(dataToSign)
    .digest();
  
  const signatureStr = base64url(signature);
  return `${dataToSign}.${signatureStr}`;
}

/**
 * Verifies a JWT string and returns its decoded payload, or null if invalid/expired.
 */
export function verifyJwt(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const [headerStr, payloadStr, signatureStr] = parts;
    const dataToSign = `${headerStr}.${payloadStr}`;
    
    const expectedSignature = crypto.createHmac('sha256', JWT_SECRET)
      .update(dataToSign)
      .digest();
    
    const expectedSignatureStr = base64url(expectedSignature);
    if (signatureStr !== expectedSignatureStr) {
      return null;
    }
    
    const payload = JSON.parse(base64urlDecode(payloadStr));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Token expired
    }
    
    return payload;
  } catch (e) {
    return null;
  }
}
