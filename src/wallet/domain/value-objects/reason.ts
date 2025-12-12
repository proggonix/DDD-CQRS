import { DomainError, ErrorMessages } from "../../../common/errors";

export class Reason {
  private constructor(private readonly value: string) {}

  static of(value: string): Reason {
    if (!value?.trim()) {
      throw new DomainError(ErrorMessages.ReasonRequired);
    }
    return new Reason(value.trim());
  }

  toString(): string {
    return this.value;
  }
}
