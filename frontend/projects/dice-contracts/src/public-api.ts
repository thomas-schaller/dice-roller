// Point d’entrée public du squelette W03 ; fonctionnalités à implémenter ensuite.
export { createRollRequest } from './lib/models/roll-request.js';
export type { DiceType, RollRequest, RollGroupRequest } from './lib/models/roll-request.js';

export { createRollResult } from './lib/models/roll-result.js';
export type { RollResult, RollGroupResult } from './lib/models/roll-result.js';

export type { DiceRollerPort } from './lib/ports/dice-roller.port.js';
export type { DiceAnimationPort } from './lib/ports/dice-animation.port.js';
