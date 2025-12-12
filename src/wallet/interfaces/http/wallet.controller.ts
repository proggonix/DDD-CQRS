import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateWalletCommand } from '../../application/commands/create-wallet.command';
import { GetBalanceQuery } from '../../application/queries/get-balance.query';
import { ListTransactionsQuery } from '../../application/queries/list-transactions.query';
import { VerifyBalanceQuery } from '../../application/queries/verify-balance.query';
import { MoneyDto, moneySchema } from './dto';
import { DepositWalletCommand } from '../../application/commands/deposit-wallet.command';
import { WithdrawWalletCommand } from '../../application/commands/withdraw-wallet.command';

@Controller('wallets')
export class WalletController {
  constructor(private readonly commandBus: CommandBus, private readonly queryBus: QueryBus) {}

  @Post()
  async create() {
    const id = await this.commandBus.execute(new CreateWalletCommand());
    return { id };
  }

  @Post(':id/deposit')
  async deposit(@Param('id') walletId: string, @Body() body: MoneyDto) {
    const dto = moneySchema.parse(body);
    await this.commandBus.execute(
      new DepositWalletCommand(walletId, dto.amount, dto.reason, dto.idempotencyKey),
    );
    return { status: 'ok' };
  }

  @Post(':id/withdraw')
  async withdraw(@Param('id') walletId: string, @Body() body: MoneyDto) {
    const dto = moneySchema.parse(body);
    await this.commandBus.execute(
      new WithdrawWalletCommand(walletId, dto.amount, dto.reason, dto.idempotencyKey),
    );
    return { status: 'ok' };
  }

  @Get(':id/balance')
  async balance(@Param('id') walletId: string) {
    const result = await this.queryBus.execute(new GetBalanceQuery(walletId));
    return result ?? { balance: 0 };
  }

  @Get(':id/transactions')
  async transactions(
    @Param('id') walletId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const parsedLimit = limit ? Number(limit) : undefined;
    const parsedOffset = offset ? Number(offset) : undefined;
    return this.queryBus.execute(new ListTransactionsQuery(walletId, parsedLimit ?? 20, parsedOffset ?? 0));
  }

  @Get(':id/verify')
  async verify(@Param('id') walletId: string) {
    return this.queryBus.execute(new VerifyBalanceQuery(walletId));
  }
}
