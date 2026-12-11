import { ErrorCode } from '../constants/error-codes';
import { AppException } from './app.exception';

/**
 * Máy trạng thái dùng chung. Mọi đổi trạng thái đi qua đây (docs/04 §6).
 *   const bagSm = new StateMachine<BagStatus>('stock_bag', BAG_TRANSITIONS);
 *   bagSm.assert(bag.status, BagStatus.LABELED);
 */
export type TransitionMap<S extends string> = Record<S, readonly S[]>;

export class StateMachine<S extends string> {
  constructor(
    private readonly name: string,
    private readonly transitions: TransitionMap<S>,
  ) {}

  can(from: S, to: S): boolean {
    return this.transitions[from]?.includes(to) ?? false;
  }

  assert(from: S, to: S): void {
    if (!this.can(from, to)) {
      throw new AppException(
        ErrorCode.INVALID_STATE_TRANSITION,
        `${this.name}: không thể chuyển từ ${from} sang ${to}`,
        { name: this.name, from, to, allowed: this.transitions[from] ?? [] },
      );
    }
  }

  allowedFrom(from: S): readonly S[] {
    return this.transitions[from] ?? [];
  }
}
