export type DiceType = 4 | 6 | 8 | 10 | 12 | 20 | 100;
export const DICE_TYPES: readonly DiceType[] = Object.freeze([4, 6, 8, 10, 12, 20, 100]);
export interface DiceBounds {
  readonly minValue: number;
  readonly maxValue: number;
  readonly faces: DiceType;
}
export const DICE_BOUNDS: readonly DiceBounds[] = Object.freeze([
  { faces: 4, minValue: 1, maxValue: 4 },
  { faces: 6, minValue: 1, maxValue: 6 },
  { faces: 8, minValue: 1, maxValue: 8 },
  { faces: 10, minValue: 0, maxValue: 9 },
  { faces: 12, minValue: 1, maxValue: 12 },
  { faces: 20, minValue: 1, maxValue: 20 },
  { faces: 100, minValue: 0, maxValue: 99 },
]);
