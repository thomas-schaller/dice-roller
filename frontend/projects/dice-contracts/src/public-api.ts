// Point d’entrée public ; fonctionnalités à implémenter ensuite.
export { createRollRequest } from './lib/models/roll-request.js';
export type { DiceType, RollRequest, RollGroupRequest } from './lib/models/roll-request.js';

export { createRollResult } from './lib/models/roll-result.js';
export type { RollResult, RollGroupResult } from './lib/models/roll-result.js';

export type { DiceRollerPort } from './lib/ports/dice-roller.port.js';
export type { DiceAnimationPort } from './lib/ports/dice-animation.port.js';

export { InvalidRollResponseError } from './lib/errors/invalid-roll-response.error.js';
export type { InvalidRollResponseParameters } from './lib/errors/invalid-roll-response.error.js';
