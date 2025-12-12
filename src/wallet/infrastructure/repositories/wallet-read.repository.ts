import { Inject, Injectable } from '@nestjs/common';
import { Kysely } from 'kysely';
import { WalletReadRepositoryInterface } from '../../application/queries/wallet-read.repository';
import { Database } from '../db/schema';

@Injectable()
export class WalletReadRepository implements WalletReadRepositoryInterface {
  constructor(@Inject('DB') private readonly db: Kysely<Database>) {}

  async getBalance(walletId: string): Promise<number | null> {
    const row = await this.db
      .selectFrom('wallets')
      .select('balance')
      .where('id', '=', walletId)
      .executeTakeFirst();

    return row ? Number(row.balance) : null;
  }

  async listTransactions(options: {
    walletId: string;
    limit: number;
    offset?: number;
  }): Promise<{ items: any[]; nextOffset?: number }> {
    const { walletId, limit, offset = 0 } = options;

    const rows = await this.db
      .selectFrom('wallet_transactions')
      .selectAll()
      .where('wallet_id', '=', walletId)
      .orderBy('occurred_at', 'desc')
      .orderBy('id', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();

    const items = rows.map((row) => ({
      id: row.id,
      walletId: row.wallet_id,
      amount: Number(row.amount),
      reason: row.reason,
      resultingBalance: Number(row.resulting_balance),
      occurredAt: row.occurred_at,
      direction: row.direction,
    }));

    const nextOffset = rows.length === limit ? offset + limit : undefined;

    return { items, nextOffset };
  }

  async verifyBalance(walletId: string) {
    const stored = await this.getBalance(walletId);
    if (stored === null) return null;

    const result = await this.db
      .selectFrom('wallet_transactions')
      .where('wallet_id', '=', walletId)
      .select((eb) => eb.fn.sum<number>('amount').as('sum'))
      .executeTakeFirst();

    const computed = Number(result?.sum ?? 0);
    return { stored, computed, ok: stored === computed };
  }
}
