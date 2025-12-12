import { Inject, Injectable } from '@nestjs/common';
import { Kysely, Transaction } from 'kysely';
import { randomUUID } from 'node:crypto';
import { WalletRepositoryInterface } from '../../domain/wallet.repository';
import { Wallet } from '../../domain/wallet.aggregate';
import { Database } from '../db/schema';
import { DomainEvent } from '../../domain/events/domain-event';
import { DomainError, ErrorMessages } from '../../../common/errors';


@Injectable()
export class WalletRepository implements WalletRepositoryInterface {
  constructor(@Inject('DB') private readonly db: Kysely<Database>) {}

  async findById(walletId: string): Promise<Wallet | null> {
    const row = await this.db
      .selectFrom('wallets')
      .select(['id', 'balance', 'version'])
      .where('id', '=', walletId)
      .executeTakeFirst();

    if (!row) return null;
    return Wallet.rehydrate({ id: row.id, balance: Number(row.balance), version: row.version });
  }

  async save(options: { wallet: Wallet; idempotencyKey?: string; reason: string }): Promise<void> {
    const maxAttempts = 3;
    let attempt = 0;
    while (true) {
      try {
        await this.persist(options);
        return;
      } catch (err) {
        const isConcurrent =
          err instanceof DomainError && err.code === ErrorMessages.ConcurrentModification;
        attempt += 1;
        if (!isConcurrent || attempt >= maxAttempts) {
          throw err;
        }
        const backoffMs = 50 * attempt;
        await this.sleep(backoffMs);
      }
    }
  }

  private async persist(options: { wallet: Wallet; idempotencyKey?: string; }) {
    const { wallet, idempotencyKey } = options;
    const snapshot = wallet.snapshot();
    const events = wallet.pullEvents();
    const transactions = wallet.pullTransactions();

    await this.db.transaction().execute(async (trx) => {
      if (idempotencyKey) {
        const existing = await trx
          .selectFrom('wallet_transactions')
          .select(['id'])
          .where('wallet_id', '=', snapshot.id)
          .where('idempotency_key', '=', idempotencyKey)
          .executeTakeFirst();

        if (existing) {
          return;
        }
      }

      const current = await trx
        .selectFrom('wallets')
        .select(['version'])
        .where('id', '=', snapshot.id)
        .forUpdate()
        .executeTakeFirst();

      if (!current) {
        await trx
          .insertInto('wallets')
          .values({
            id: snapshot.id,
            balance: snapshot.balance,
            version: snapshot.version,
            created_at: new Date(),
            updated_at: new Date(),
          })
          .execute();
      } else {
        const updated = await trx
          .updateTable('wallets')
          .set({
            balance: snapshot.balance,
            version: current.version + 1,
            updated_at: new Date(),
          })
          .where('id', '=', snapshot.id)
          .where('version', '=', current.version)
          .executeTakeFirst();

        const rowCount = updated.numUpdatedRows ?? 0;
        if (Number(rowCount) === 0) {
          throw new DomainError(ErrorMessages.ConcurrentModification);
        }

        wallet.incrementVersion();
      }

      for (const transaction of transactions) {
        await trx
          .insertInto('wallet_transactions')
          .values({
            id: transaction.id,
            wallet_id: transaction.walletId,
            amount: transaction.amount,
            reason: transaction.reason.toString(),
            resulting_balance: transaction.resultingBalance,
            occurred_at: transaction.occurredAt,
            direction: transaction.direction,
            idempotency_key: idempotencyKey ?? null,
          })
          .execute();
      }

      for (const event of events) {
        await this.insertOutbox(trx, event, snapshot.id);
      }
    });
  }

  private sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async insertOutbox(trx: Transaction<Database>, event: DomainEvent, walletId: string) {
    await trx
      .insertInto('domain_events_outbox')
      .values({
        id: randomUUID(),
        wallet_id: walletId,
        type: event.type,
        payload: event.payload,
        occurred_at: event.occurredAt,
        processed_at: null,
      })
      .execute();
  }
}
