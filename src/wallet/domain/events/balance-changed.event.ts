import { DomainEvent } from "./domain-event";

export class BalanceChangedEvent implements DomainEvent {
  readonly type = 'wallet.balance_changed';
  readonly occurredAt: Date;

  constructor(
    readonly walletId: string,
    readonly delta: number,
    readonly balanceAfter: number,
    readonly reason: string,
    occurredAt: Date = new Date(),
  ) {
    this.occurredAt = occurredAt;
  }

  get payload() {
    return {
      walletId: this.walletId,
      delta: this.delta,
      balanceAfter: this.balanceAfter,
      reason: this.reason,
    } as const;
  }
}
