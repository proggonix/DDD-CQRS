export type TransactionRecord = {
  id: string;
  walletId: string;
  amount: number;
  reason: string;
  resultingBalance: number;
  occurredAt: Date;
  direction: 'deposit' | 'withdraw';
};

export interface WalletReadRepositoryInterface {
  getBalance(walletId: string): Promise<number | null>;
  listTransactions(options: {
    walletId: string;
    limit: number;
    offset?: number;
  }): Promise<{ items: TransactionRecord[]; nextOffset?: number }>;
  verifyBalance(walletId: string): Promise<{ stored: number; computed: number; ok: boolean } | null>;
}
