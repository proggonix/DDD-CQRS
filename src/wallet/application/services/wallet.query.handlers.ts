import { Inject } from '@nestjs/common';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetBalanceQuery } from '../queries/get-balance.query';
import { ListTransactionsQuery } from '../queries/list-transactions.query';
import { VerifyBalanceQuery } from '../queries/verify-balance.query';
import { WalletReadRepositoryInterface } from '../queries/wallet-read.repository';
import { WALLET_READ_REPOSITORY } from '../application.tokens';

@QueryHandler(GetBalanceQuery)
export class GetBalanceHandler implements IQueryHandler<GetBalanceQuery> {
  constructor(@Inject(WALLET_READ_REPOSITORY) private readonly readRepo: WalletReadRepositoryInterface) {}

  async execute(query: GetBalanceQuery): Promise<{ balance: number } | null> {
    const balance = await this.readRepo.getBalance(query.walletId);
    return balance === null ? null : { balance };
  }
}

@QueryHandler(ListTransactionsQuery)
export class ListTransactionsHandler implements IQueryHandler<ListTransactionsQuery> {
  constructor(@Inject(WALLET_READ_REPOSITORY) private readonly readRepo: WalletReadRepositoryInterface) {}

  async execute(query: ListTransactionsQuery) {
    return this.readRepo.listTransactions({
      walletId: query.walletId,
      limit: query.limit,
      offset: query.offset,
    });
  }
}

@QueryHandler(VerifyBalanceQuery)
export class VerifyBalanceHandler implements IQueryHandler<VerifyBalanceQuery> {
  constructor(@Inject(WALLET_READ_REPOSITORY) private readonly readRepo: WalletReadRepositoryInterface) {}

  async execute(query: VerifyBalanceQuery) {
    return this.readRepo.verifyBalance(query.walletId);
  }
}
