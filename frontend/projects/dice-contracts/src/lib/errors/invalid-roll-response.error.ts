export interface InvalidRollResponseParameters {
  readonly expectedGroupCount: number;
  readonly actualGroupCount: number;
}

export class InvalidRollResponseError extends Error {
  readonly code = 'INVALID_RESPONSE';
  readonly parameters: Readonly<InvalidRollResponseParameters>;

  constructor(parameters: InvalidRollResponseParameters) {
    super('Le nombre de groupes reçus ne correspond pas à la demande.');
    this.name = 'InvalidRollResponseError';
    this.parameters = Object.freeze({ ...parameters });
  }
}
