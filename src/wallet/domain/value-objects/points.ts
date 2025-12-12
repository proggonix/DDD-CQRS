import { DomainError, ErrorMessages } from "../../../common/errors";

export class Points {
  private constructor(private readonly value: number) {}

  static zero(): Points {
    return new Points(0);
  }

  static fromBalance(value: number): Points {
    if (!Number.isInteger(value) || value < 0) {
      throw new DomainError(ErrorMessages.BalanceMustBeNonNegative);
    }
    return new Points(value);
  }

  static of(value: number): Points {
    if (!Number.isInteger(value) || value <= 0) {
      throw new DomainError(ErrorMessages.PointsMustBePositive);
    }
    return new Points(value);
  }

  add(other: Points): Points {
    return new Points(this.value + other.value);
  }

  subtract(other: Points): Points {
    const result = this.value - other.value;
    if (result < 0) {
      throw new DomainError(ErrorMessages.PointsCannotBeNegative);
    }
    return new Points(result);
  }

  isLessThan(other: Points): boolean {
    return this.value < other.value;
  }

  asNumber(): number {
    return this.value;
  }
}
