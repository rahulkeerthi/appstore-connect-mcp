import jwt from 'jsonwebtoken';
import fs from 'fs';

export interface AuthConfig {
  keyId: string;
  issuerId: string;
  privateKeyPath: string;
}

export class AuthService {
  private config: AuthConfig;
  private privateKey: string;
  private cachedToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(config: AuthConfig) {
    this.config = config;
    this.privateKey = fs.readFileSync(config.privateKeyPath, 'utf8');
  }

  generateToken(): string {
    const now = Math.floor(Date.now() / 1000);

    // Return cached token if still valid (with 60s buffer)
    if (this.cachedToken && this.tokenExpiry > now + 60) {
      return this.cachedToken;
    }

    // Token expires in 20 minutes (Apple's maximum)
    const expiry = now + 20 * 60;

    const payload = {
      iss: this.config.issuerId,
      iat: now,
      exp: expiry,
      aud: 'appstoreconnect-v1',
    };

    const token = jwt.sign(payload, this.privateKey, {
      algorithm: 'ES256',
      header: {
        alg: 'ES256',
        kid: this.config.keyId,
        typ: 'JWT',
      },
    });

    this.cachedToken = token;
    this.tokenExpiry = expiry;

    return token;
  }

  getHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.generateToken()}`,
      'Content-Type': 'application/json',
    };
  }
}
