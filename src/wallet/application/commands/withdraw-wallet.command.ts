export class WithdrawWalletCommand {
  constructor(
    public readonly walletId: string,
    public readonly amount: number,
    public readonly reason: string,
    public readonly idempotencyKey?: string,
  ) {}
}
