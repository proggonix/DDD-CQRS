import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { DepositWalletHandler, WithdrawWalletHandler } from './services/wallet.command.service';
import {
  GetBalanceHandler,
  ListTransactionsHandler,
  VerifyBalanceHandler,
} from './services/wallet.query.handlers';

const commandHandlers = [DepositWalletHandler, WithdrawWalletHandler];
const queryHandlers = [GetBalanceHandler, ListTransactionsHandler, VerifyBalanceHandler];

@Module({
  imports: [CqrsModule],
  providers: [...commandHandlers, ...queryHandlers],
  exports: [...commandHandlers, ...queryHandlers],
})
export class WalletApplicationModule {}
