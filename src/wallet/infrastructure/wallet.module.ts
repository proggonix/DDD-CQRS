import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ScheduleModule } from '@nestjs/schedule';
import {
  DepositWalletHandler,
  WithdrawWalletHandler,
  CreateWalletHandler,
} from '../application/services/wallet.command.service';
import {
  GetBalanceHandler,
  ListTransactionsHandler,
  VerifyBalanceHandler,
} from '../application/services/wallet.query.handlers';
import { WALLET_READ_REPOSITORY, WALLET_REPOSITORY } from '../application/application.tokens';
import { WalletRepository } from './repositories/wallet-write.repository';
import { WalletReadRepository } from './repositories/wallet-read.repository';
import { createKysely } from './db/kysely';
import { OutboxService } from './outbox/outbox.service';
import { OutboxCron } from './outbox/outbox.cron';

@Module({
  imports: [CqrsModule, ScheduleModule.forRoot()],
  providers: [
    {
      provide: 'DB',
      useFactory: () => {
        const url = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/postgres';
        return createKysely(url);
      },
    },
    {
      provide: WALLET_REPOSITORY,
      useClass: WalletRepository,
    },
    {
      provide: WALLET_READ_REPOSITORY,
      useClass: WalletReadRepository,
    },
    OutboxService,
    OutboxCron,
    WalletRepository,
    WalletReadRepository,
    DepositWalletHandler,
    WithdrawWalletHandler,
    CreateWalletHandler,
    GetBalanceHandler,
    ListTransactionsHandler,
    VerifyBalanceHandler,
  ],
  exports: [WALLET_REPOSITORY, WALLET_READ_REPOSITORY],
})
export class WalletModule {}
