import { Global, Module } from '@nestjs/common';
import { JoseTokenService, TokenExtractorService, TokenService } from 'src/libs/tokens/services';

@Global()
@Module({
  imports: [],
  controllers: [],
  providers: [JoseTokenService, TokenExtractorService, TokenService],
  exports: [TokenService],
})
export class TokensModule {}
