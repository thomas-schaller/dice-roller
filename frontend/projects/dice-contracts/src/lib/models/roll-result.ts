import type { DiceType } from './roll-request.js';

export interface RollGroupResult {
  readonly faces: DiceType;
  readonly values: readonly number[];
  readonly modifier: number;
  readonly total: number;
}

export interface RollResult {
  readonly groups: readonly RollGroupResult[];
  readonly total: number;
}

export function createRollResult(result: RollResult): RollResult {
  void result;
  return Object.freeze({
    total: Object.freeze(result.total),
    groups: Object.freeze(
      result.groups.map((group) =>
        Object.freeze({ ...group, values: Object.freeze([...group.values]) }),
      ),
    ),
  });
}
