export type DiceType = 4 | 6 | 8 | 10 | 12 | 20 | 100;

export interface RollGroupRequest {
  readonly faces: DiceType;
  readonly quantity: number;
  readonly modifier: number;
}

export interface RollRequest {
  readonly groups: readonly RollGroupRequest[];
}

export function createRollRequest(request: RollRequest): RollRequest {
  return Object.freeze({
    groups: Object.freeze(request.groups.map((group) => Object.freeze({ ...group }))),
  });
}
