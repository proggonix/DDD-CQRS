import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { WalletHttpModule } from './wallet/interfaces/http/wallet-http.module';
import { WalletModule } from './wallet/infrastructure/wallet.module';

@Module({
  imports: [CqrsModule, WalletModule, WalletHttpModule],
})
export class AppModule {}
