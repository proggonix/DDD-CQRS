export class DepositWalletCommand {
  constructor(
    public readonly walletId: string,
    public readonly amount: number,
    public readonly reason: string,
    public readonly idempotencyKey?: string,
  ) {}
}
