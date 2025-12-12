import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateWalletCommand } from '../commands/create-wallet.command';
import { WalletRepositoryInterface } from '../../domain/wallet.repository';
import { Points } from '../../domain/value-objects/points';
import { Reason } from '../../domain/value-objects/reason';
import { Wallet } from '../../domain/wallet.aggregate';
import { WALLET_REPOSITORY } from '../application.tokens';
import { DepositWalletCommand } from '../commands/deposit-wallet.command';
import { WithdrawWalletCommand } from '../commands/withdraw-wallet.command';

@CommandHandler(DepositWalletCommand)
export class DepositWalletHandler implements ICommandHandler<DepositWalletCommand> {
  constructor(@Inject(WALLET_REPOSITORY) private readonly walletRepo: WalletRepositoryInterface) {}

  async execute(command: DepositWalletCommand): Promise<void> {
    const wallet =
      (await this.walletRepo.findById(command.walletId)) ?? Wallet.create(command.walletId);

    const amount = Points.of(command.amount);
    const reason = Reason.of(command.reason);
    wallet.deposit(amount, reason);

    await this.walletRepo.save({
      wallet,
      idempotencyKey: command.idempotencyKey,
      reason: reason.toString(),
    });
  }
}

@CommandHandler(CreateWalletCommand)
export class CreateWalletHandler implements ICommandHandler<CreateWalletCommand, string> {
  constructor(@Inject(WALLET_REPOSITORY) private readonly walletRepo: WalletRepositoryInterface) {}

  async execute(command: CreateWalletCommand): Promise<string> {
    const wallet = Wallet.create(command.walletId);
    await this.walletRepo.save({ wallet, reason: 'wallet_created' });
    return wallet.snapshot().id;
  }
}

@CommandHandler(WithdrawWalletCommand)
export class WithdrawWalletHandler implements ICommandHandler<WithdrawWalletCommand> {
  constructor(@Inject(WALLET_REPOSITORY) private readonly walletRepo: WalletRepositoryInterface) {}

  async execute(command: WithdrawWalletCommand): Promise<void> {
    const existing = await this.walletRepo.findById(command.walletId);
    const wallet = existing ?? Wallet.create(command.walletId);

    const amount = Points.of(command.amount);
    const reason = Reason.of(command.reason);
    wallet.withdraw(amount, reason);

    await this.walletRepo.save({
      wallet,
      idempotencyKey: command.idempotencyKey,
      reason: reason.toString(),
    });
  }
}
