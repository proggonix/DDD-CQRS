import { Generated } from 'kysely';

export interface WalletsTable {
  id: string;
  balance: number;
  version: number;
  created_at: Date;
  updated_at: Date;
}

export interface WalletTransactionsTable {
  id: string;
  wallet_id: string;
  amount: number;
  reason: string;
  resulting_balance: number;
  occurred_at: Date;
  idempotency_key: string | null;
  direction: 'credit' | 'debit';
}

export interface DomainEventsOutboxTable {
  id: Generated<string>;
  wallet_id: string;
  type: string;
  payload: unknown;
  occurred_at: Date;
  processed_at: Date | null;
}

export interface Database {
  wallets: WalletsTable;
  wallet_transactions: WalletTransactionsTable;
  domain_events_outbox: DomainEventsOutboxTable;
}
