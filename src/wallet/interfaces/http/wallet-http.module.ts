import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { WalletController } from './wallet.controller';

@Module({
  imports: [CqrsModule],
  controllers: [WalletController],
})
export class WalletHttpModule {}
