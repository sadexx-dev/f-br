import { Global, Module } from '@nestjs/common';
import { TokensModule } from 'src/libs/tokens/tokens.module';
import { JwtFullAccessGuard } from 'src/libs/guards/common/guards';

@Global()
@Module({
  imports: [TokensModule],
  controllers: [],
  providers: [JwtFullAccessGuard],
  exports: [JwtFullAccessGuard],
})
export class GuardsModule {}
