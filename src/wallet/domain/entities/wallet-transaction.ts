import { randomUUID } from 'node:crypto';
import { Reason } from '../value-objects/reason';
import { DomainError, ErrorMessages } from '../../../common/errors';

type Direction = 'credit' | 'debit';

export class WalletTransaction {
  private constructor(
    readonly id: string,
    readonly walletId: string,
    readonly amount: number,
    readonly reason: Reason,
    readonly resultingBalance: number,
    readonly occurredAt: Date,
  ) {}

  static create(options: {
    id?: string;
    walletId: string;
    amount: number;
    reason: Reason;
    resultingBalance: number;
    occurredAt?: Date;
  }): WalletTransaction {
    const id = options.id ?? randomUUID();
    const occurredAt = options.occurredAt ?? new Date();

    if (!options.walletId) {
      throw new DomainError(ErrorMessages.WalletIdRequired);
    }
    if (!Number.isInteger(options.amount) || options.amount === 0) {
      throw new DomainError(ErrorMessages.TransactionAmountInvalid);
    }
    if (options.resultingBalance < 0) {
      throw new DomainError(ErrorMessages.TransactionBalanceNegative);
    }

    return new WalletTransaction(
      id,
      options.walletId,
      options.amount,
      options.reason,
      options.resultingBalance,
      occurredAt,
    );
  }

  get direction(): Direction {
    return this.amount >= 0 ? 'credit' : 'debit';
  }
}
