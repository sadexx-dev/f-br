import { Injectable } from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { JoseTokenService, TokenExtractorService } from 'src/libs/tokens/services';
import { IExtractionStrategy, IJwtTokenPayload } from 'src/libs/tokens/common/interfaces';

@Injectable()
export class TokenService {
  constructor(
    private readonly joseTokenService: JoseTokenService,
    private readonly tokenExtractorService: TokenExtractorService,
  ) {}

  /**
   ** EXTRACTION STRATEGIES
   */

  public extract(request: FastifyRequest, strategies: IExtractionStrategy[]): string | null {
    return this.tokenExtractorService.extract(request, strategies);
  }

  /**
   ** JWT TOKENS (Access)
   */

  public async verifyAccessToken(token: string): Promise<IJwtTokenPayload> {
    return await this.joseTokenService.verify(token);
  }
}
