import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OutboxService } from './outbox.service';

@Injectable()
export class OutboxCron {
  private readonly logger = new Logger(OutboxCron.name);
  private running = false;

  constructor(private readonly outbox: OutboxService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleOutboxPoll() {
    if (this.running) return;
    this.running = true;
    try {
      await this.outbox.publishPending(async (event) => {
        this.logger.log(`Delivering event ${event.type}`);
      });
    } catch (err) {
      this.logger.error('Outbox poll failed', err as Error);
    } finally {
      this.running = false;
    }
  }
}
