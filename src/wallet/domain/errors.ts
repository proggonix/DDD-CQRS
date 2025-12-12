import { DomainError, ErrorMessages } from '../../common/errors';

export class InsufficientFundsError extends DomainError {
  constructor() {
    super(ErrorMessages.InsufficientFunds, 'Balance would become negative');
  }
}

export class InvalidOperationError extends DomainError {
  constructor(code: ErrorMessages = ErrorMessages.InvalidOperation, message?: string) {
    super(code, message);
  }
}
