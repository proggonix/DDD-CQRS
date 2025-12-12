import { randomUUID } from 'node:crypto';
import { BalanceChangedEvent } from './events/balance-changed.event';
import { WalletCreatedEvent } from './events/wallet-created.event';
import { InsufficientFundsError, InvalidOperationError } from './errors';
import { Points } from './value-objects/points';
import { Reason } from './value-objects/reason';
import { WalletTransaction } from './entities/wallet-transaction';
import { ErrorMessages } from '../../common/errors';

export type WalletSnapshot = {
  id: string;
  balance: number;
  version: number;
};

export class Wallet {
  private pendingEvents: Array<BalanceChangedEvent | WalletCreatedEvent> = [];
  private pendingTransactions: WalletTransaction[] = [];

  private constructor(readonly id: string, private balance: Points, private version: number) {}

  static create(id?: string): Wallet {
    const walletId = id ?? randomUUID();
    if (!walletId) {
      throw new InvalidOperationError(ErrorMessages.WalletIdRequired);
    }
    const wallet = new Wallet(walletId, Points.zero(), 0);
    wallet.record(new WalletCreatedEvent(walletId));
    return wallet;
  }

  static rehydrate(snapshot: WalletSnapshot): Wallet {
    return new Wallet(snapshot.id, Points.fromBalance(snapshot.balance), snapshot.version);
  }

  deposit(amount: Points, reason: Reason) {
    const delta = amount.asNumber();
    this.balance = this.balance.add(amount);
    const occurredAt = new Date();
    const transaction = WalletTransaction.create({
      walletId: this.id,
      amount: delta,
      reason,
      resultingBalance: this.balance.asNumber(),
      occurredAt,
    });
    this.pendingTransactions.push(transaction);

    this.record(
      new BalanceChangedEvent(this.id, delta, this.balance.asNumber(), reason.toString(), occurredAt),
    );
  }

  withdraw(amount: Points, reason: Reason) {
    const delta = amount.asNumber();
    if (this.balance.isLessThan(amount)) {
      throw new InsufficientFundsError();
    }

    this.balance = this.balance.subtract(amount);
    const occurredAt = new Date();
    const transaction = WalletTransaction.create({
      walletId: this.id,
      amount: -delta,
      reason,
      resultingBalance: this.balance.asNumber(),
      occurredAt,
    });
    this.pendingTransactions.push(transaction);

    this.record(
      new BalanceChangedEvent(
        this.id,
        -delta,
        this.balance.asNumber(),
        reason.toString(),
        occurredAt,
      ),
    );
  }

  snapshot(): WalletSnapshot {
    return {
      id: this.id,
      balance: this.balance.asNumber(),
      version: this.version,
    };
  }

  pullEvents() {
    const events = [...this.pendingEvents];
    this.pendingEvents = [];
    return events;
  }

  pullTransactions() {
    const transactions = [...this.pendingTransactions];
    this.pendingTransactions = [];
    return transactions;
  }

  incrementVersion() {
    this.version += 1;
  }

  private record(event: BalanceChangedEvent | WalletCreatedEvent) {
    if (!event) {
      throw new InvalidOperationError(ErrorMessages.EventRequired);
    }
    this.pendingEvents.push(event);
  }
}
