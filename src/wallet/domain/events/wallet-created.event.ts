import { DomainEvent } from './domain-event';

export class WalletCreatedEvent implements DomainEvent {
  readonly type = 'wallet.created';
  readonly occurredAt: Date;

  constructor(readonly walletId: string) {
    this.occurredAt = new Date();
  }

  get payload() {
    return { walletId: this.walletId } as const;
  }
}
