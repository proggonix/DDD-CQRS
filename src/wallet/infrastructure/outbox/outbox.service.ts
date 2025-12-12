import { Inject, Injectable, Logger } from '@nestjs/common';
import { Kysely } from 'kysely';
import { DomainEvent } from '../../domain/events/domain-event';
import { Database } from '../db/schema';

@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);

  constructor(@Inject('DB') private readonly db: Kysely<Database>) {}

  async publishPending(processor: (event: DomainEvent) => Promise<void>) {
    const rows = await this.db
      .selectFrom('domain_events_outbox')
      .selectAll()
      .where('processed_at', 'is', null)
      .limit(50)
      .execute();

    for (const row of rows) {
      await processor({
        type: row.type,
        occurredAt: row.occurred_at,
        payload: row.payload as Record<string, unknown>,
      });

      await this.db
        .updateTable('domain_events_outbox')
        .set({ processed_at: new Date() })
        .where('id', '=', row.id as string)
        .execute();

      this.logger.debug(`Published event ${row.type} for wallet ${row.wallet_id}`);
    }
  }
}
