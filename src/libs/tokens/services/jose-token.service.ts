import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { decodeJwt, jwtVerify } from 'jose';
import { ENV_CONFIG_TOKEN } from 'src/config/common/constants';
import { EnvConfig } from 'src/config/common/types';
import { LokiLogger } from 'src/libs/logger';
import { IJwtTokenPayload } from 'src/libs/tokens/common/interfaces';
import crypto from 'crypto';
import { EEnvironment } from 'src/common/enums';

@Injectable()
export class JoseTokenService {
  private readonly lokiLogger = new LokiLogger(JoseTokenService.name);
  private readonly expirationTime: number;
  private readonly publicKeys: Record<EEnvironment, crypto.KeyObject>;

  constructor(private readonly configService: ConfigService) {
    const {
      JWT_ACCESS_TOKEN_EXPIRATION_TIME,
      JWT_ACCESS_TOKEN_PUBLIC_KEY_LOCAL,
      JWT_ACCESS_TOKEN_PUBLIC_KEY_DEV,
      JWT_ACCESS_TOKEN_PUBLIC_KEY_STAGE,
    } = this.configService.getOrThrow<EnvConfig>(ENV_CONFIG_TOKEN);

    this.expirationTime = JWT_ACCESS_TOKEN_EXPIRATION_TIME;
    this.initializeKeys({
      [EEnvironment.LOCAL]: JWT_ACCESS_TOKEN_PUBLIC_KEY_LOCAL,
      [EEnvironment.DEVELOPMENT]: JWT_ACCESS_TOKEN_PUBLIC_KEY_DEV,
      [EEnvironment.STAGING]: JWT_ACCESS_TOKEN_PUBLIC_KEY_STAGE,
      [EEnvironment.PRODUCTION]: JWT_ACCESS_TOKEN_PUBLIC_KEY_STAGE,
    });
  }

  /**
   * Initialize ECDSA P-256 public keys from PEM strings for each environment
   * @param publicKeysPem - Record mapping each environment to its public key PEM string
   * @remarks
   * - Expects public keys in PEM format using SPKI structure
   * - Keys are created as crypto.KeyObject instances using createPublicKey
   * - Used exclusively for JWT verification with ES256 algorithm
   */
  private initializeKeys(publicKeysPem: Record<EEnvironment, string>): void {
    const publicKeys = {} as Record<EEnvironment, crypto.KeyObject>;
    try {
      for (const [environment, publicKeyPem] of Object.entries(publicKeysPem)) {
        publicKeys[environment as EEnvironment] = crypto.createPublicKey({
          key: publicKeyPem,
          format: 'pem',
          type: 'spki',
        });
      }

      this.lokiLogger.debug('ES256 (ECDSA P-256) keys initialized successfully');
    } catch (error) {
      this.lokiLogger.error(`Failed to initialize ES256 keys: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Maps JWT issuer claim to the corresponding environment
   * @param iss - The 'iss' (issuer) claim value from the JWT
   * @returns The matching EEnvironment enum value
   * @throws UnauthorizedException If issuer is missing or invalid
   */
  private resolveEnvironmentByIss(iss: string | undefined): EEnvironment {
    const validEnvironments = Object.values(EEnvironment) as string[];

    if (!iss || !validEnvironments.includes(iss)) {
      throw new UnauthorizedException('Invalid token issuer');
    }

    return iss as EEnvironment;
  }

  /**
   * Verifies a JWT token using ES256.
   * @param token - The JWT token to verify
   * @returns The payload of the JWT token if valid, otherwise throws an error
   * @throws UnauthorizedException - If the token is invalid
   *
   * @remarks
   * - Validates signature using ES256 (ECDSA P-256) and the public key
   * - Checks expiration (exp claim)
   * - Allows 5-second clock skew (clockTolerance)
   */
  public async verify(token: string): Promise<IJwtTokenPayload> {
    try {
      const { iss } = decodeJwt(token);
      const environment = this.resolveEnvironmentByIss(iss);
      const publicKey = this.publicKeys[environment];

      const { payload } = await jwtVerify<IJwtTokenPayload>(token, publicKey, {
        algorithms: ['ES256'],
        typ: 'JWT',
        issuer: iss,
        clockTolerance: '5s',
        maxTokenAge: `${this.expirationTime}s`,
      });

      return payload;
    } catch (error) {
      this.lokiLogger.error(`Failed to verify token: ${(error as Error).message}`);
      throw new UnauthorizedException('Invalid token');
    }
  }
}
