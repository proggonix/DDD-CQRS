export class ListTransactionsQuery {
  constructor(
    public readonly walletId: string,
    public readonly limit: number = 20,
    public readonly offset: number = 0,
  ) {}
}
