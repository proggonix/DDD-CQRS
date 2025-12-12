export enum ErrorMessages {
  InsufficientFunds = 'INSUFFICIENT_FUNDS',
  InvalidOperation = 'INVALID_OPERATION',
  EventRequired = 'EVENT_REQUIRED',
  PointsMustBePositive = 'POINTS_MUST_BE_POSITIVE',
  PointsCannotBeNegative = 'POINTS_CANNOT_BE_NEGATIVE',
  BalanceMustBeNonNegative = 'BALANCE_MUST_BE_NON_NEGATIVE',
  ReasonRequired = 'REASON_REQUIRED',
  WalletIdRequired = 'WALLET_ID_REQUIRED',
  TransactionAmountInvalid = 'TRANSACTION_AMOUNT_INVALID',
  TransactionBalanceNegative = 'TRANSACTION_BALANCE_NEGATIVE',
  ConcurrentModification = 'CONCURRENT_MODIFICATION',
}

export class DomainError extends Error {
  constructor(readonly code: ErrorMessages, message?: string) {
    super(message ?? code);
  }
}
