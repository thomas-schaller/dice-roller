import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  PLATFORM_ID,
  booleanAttribute,
  computed,
  effect,
  inject,
  linkedSignal,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { applyEach, form, FormField, required, min, max, validate } from '@angular/forms/signals';
import { DiceRollerFacade, provideDiceRollerInstance } from '@thomas-schaller/dice-angular';
import {
  createRollRequest,
  DiceError,
  DICE_LIMITS,
  DICE_TYPES,
  normalizeDiceError,
  isDiceType,
  validateRollRequest,
  type RollGroupRequest,
  type RollRequest,
  type RollResult,
} from '@thomas-schaller/dice-contracts';
import { translations, type DiceLanguage } from './translations';
import { DiceFace } from './dice-face/dice-face';
export type DiceRollerMode = 'simple' | 'modifier' | 'advanced';
const MODES = ['simple', 'modifier', 'advanced'] as const;
type EditableGroup = { faces: string; quantity: number; modifier: number };
const DEFAULT_REQUEST = createRollRequest({ groups: [{ faces: 6, quantity: 1, modifier: 0 }] });

function accumulateResult(previous: RollResult | null, latest: RollResult): RollResult {
  return previous
    ? { groups: [...previous.groups, ...latest.groups], total: previous.total + latest.total }
    : latest;
}

@Component({
  host: { '[attr.lang]': 'language()' },
  selector: 'dice-roller',
  standalone: true,
  imports: [FormField, DiceFace],
  providers: [provideDiceRollerInstance()],
  templateUrl: './dice-roller.html',
  styleUrl: './dice-roller.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiceRoller implements OnDestroy {
  private static nextId = 0;
  readonly id = `dice-roller-${DiceRoller.nextId++}`;
  readonly request = input<RollRequest>(DEFAULT_REQUEST);
  readonly editable = input(true, { transform: booleanAttribute });
  readonly autoRoll = input(false, { transform: booleanAttribute });
  readonly language = input<DiceLanguage>('fr');
  readonly mode = input<DiceRollerMode>('modifier');
  readonly showModeSelector = input(false, { transform: booleanAttribute });
  private readonly selectedMode = linkedSignal(() => this.mode());
  readonly activeMode = computed(() => {
    return this.showModeSelector() ? this.selectedMode() : this.mode();
  });
  readonly modes = MODES;
  readonly rolled = output<RollResult>();
  readonly rollFailed = output<DiceError>();
  readonly cancelled = output<void>();
  readonly configurationFailed = output<DiceError>();
  readonly facade = inject(DiceRollerFacade);
  readonly state = this.facade.state;
  readonly retain = signal(false);
  private readonly completedDisplay = signal<RollResult | null>(null);
  private readonly retainedForRoll = signal<RollResult | null>(null);
  readonly displayedResult = computed(() => {
    const { phase, result } = this.state();
    return phase === 'ANIMATING' && result
      ? accumulateResult(this.retainedForRoll(), result)
      : this.completedDisplay();
  });
  readonly busy = computed(() => ['ROLLING', 'ANIMATING'].includes(this.state().phase));
  readonly copy = computed(() => translations[this.language()]);
  readonly faces = DICE_TYPES;
  readonly numericFields = computed(() => {
    if (this.activeMode() === 'simple') return ['quantity'] as const;
    return ['quantity', 'modifier'] as const;
  });
  private readonly model = signal<EditableGroup[]>([{ faces: '6', quantity: 1, modifier: 0 }]);
  readonly groupsForm = form(this.model, (path) => {
    applyEach(path, (group) => {
      required(group.faces);
      validate(group.faces, ({ value }) =>
        DICE_TYPES.some((faces) => String(faces) === value()) ? null : { kind: 'diceType' },
      );
      required(group.quantity);
      min(group.quantity, DICE_LIMITS.minQuantity);
      max(group.quantity, DICE_LIMITS.maxQuantity);
      validate(group.quantity, ({ value }) =>
        Number.isInteger(value()) ? null : { kind: 'integer' },
      );
      required(group.modifier);
      min(group.modifier, DICE_LIMITS.minModifier);
      max(group.modifier, DICE_LIMITS.maxModifier);
      validate(group.modifier, ({ value }) =>
        Number.isInteger(value()) ? null : { kind: 'integer' },
      );
    });
  });
  get form() {
    return this.groupsForm[0]!;
  }
  readonly activeGroups = computed(() => {
    const count = this.activeMode() === 'advanced' ? this.model().length : 1;
    return Array.from({ length: count }, (_, index) => this.groupsForm[index]!);
  });
  readonly invalid = computed(() =>
    this.activeGroups().some(
      (group) =>
        group.faces().invalid() ||
        group.quantity().invalid() ||
        (this.activeMode() !== 'simple' && group.modifier().invalid()),
    ),
  );
  readonly validationError = computed(() => {
    for (const group of this.activeGroups()) {
      if (group.quantity().invalid() && group.quantity().touched()) {
        return this.copy().quantityError;
      }
      const modifier = group.modifier();
      if (this.activeMode() !== 'simple' && modifier.invalid() && modifier.touched()) {
        return this.copy().modifierError;
      }
    }
    return null;
  });
  readonly canAddGroup = computed(
    () =>
      this.editable() &&
      !this.busy() &&
      this.activeMode() === 'advanced' &&
      this.model().length < DICE_LIMITS.maxGroups,
  );
  readonly canRemoveGroup = computed(
    () =>
      this.editable() &&
      !this.busy() &&
      this.activeMode() === 'advanced' &&
      this.model().length > DICE_LIMITS.minGroups,
  );
  readonly configurationError = computed(() => {
    try {
      validateRollRequest(this.request());
      if (
        !MODES.some((mode) => mode === this.mode()) ||
        (this.mode() !== 'advanced' && this.request().groups.length !== 1) ||
        (this.mode() === 'simple' && this.request().groups[0]!.modifier !== 0) ||
        (this.editable() && this.autoRoll())
      )
        throw new DiceError('INVALID_CONFIGURATION');
      return null;
    } catch (error) {
      return normalizeDiceError(error, 'INVALID_CONFIGURATION');
    }
  });
  private initial = DEFAULT_REQUEST;
  private configuredRequest: RollRequest | undefined;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private autoActivated = false;
  private destroyed = false;
  constructor() {
    effect(() => {
      const request = this.request();
      const autoRoll = this.autoRoll();
      const error = this.configurationError();
      const busy = this.busy();
      untracked(() => {
        if (error) {
          this.autoActivated = false;
          this.configurationFailed.emit(error);
          return;
        }
        if (this.configuredRequest !== request) {
          this.configuredRequest = request;
          this.initial = createRollRequest(request);
          this.resetForm(request);
        }
        if (!autoRoll) this.autoActivated = false;
        if (autoRoll && !this.autoActivated && this.browser && !busy) {
          this.autoActivated = true;
          void this.start();
        }
      });
    });
  }
  async start(): Promise<void> {
    if (this.destroyed || this.busy() || this.configurationError()) return;
    for (const group of this.activeGroups()) group().markAsTouched();
    if (this.invalid()) return;
    const groups: RollGroupRequest[] = [];
    for (const group of this.activeGroups()) {
      const value = group().value();
      const faces = Number(value.faces);
      if (!isDiceType(faces)) return;
      groups.push({
        faces,
        quantity: value.quantity,
        modifier: this.activeMode() === 'simple' ? 0 : value.modifier,
      });
    }
    const request = createRollRequest({ groups });
    const retained = this.editable() && this.retain() ? this.completedDisplay() : null;
    this.retainedForRoll.set(retained);
    try {
      const result = await this.facade.service.roll(request);
      if (!this.destroyed) {
        this.completedDisplay.set(accumulateResult(retained, result));
        this.rolled.emit(result);
      }
    } catch (error) {
      if (this.destroyed) return;
      const normalized = normalizeDiceError(error);
      if (normalized.code === 'CANCELLED') this.cancelled.emit();
      else this.rollFailed.emit(normalized);
    }
  }
  changeMode(value: string): void {
    if (!this.showModeSelector() || !this.editable() || this.busy()) return;
    const mode = MODES.find((entry) => entry === value);
    if (mode) this.selectedMode.set(mode);
  }
  addGroup(): void {
    if (!this.canAddGroup()) return;
    this.model.update((groups) => [...groups, { faces: '6', quantity: 1, modifier: 0 }]);
  }
  removeGroup(index: number): void {
    if (!this.canRemoveGroup() || index < 0 || index >= this.model().length) return;
    this.model.update((groups) => groups.filter((_, position) => position !== index));
  }
  canAdjust(field: 'quantity' | 'modifier', delta: -1 | 1, index = 0): boolean {
    const group = this.activeGroups()[index];
    if (!group || !this.numericFields().some((entry) => entry === field)) return false;
    const value = group[field]().value();
    const minValue = field === 'quantity' ? DICE_LIMITS.minQuantity : DICE_LIMITS.minModifier;
    const maxValue = field === 'quantity' ? DICE_LIMITS.maxQuantity : DICE_LIMITS.maxModifier;
    return (
      this.editable() &&
      !this.busy() &&
      Number.isInteger(value) &&
      value >= minValue &&
      value <= maxValue &&
      value + delta >= minValue &&
      value + delta <= maxValue
    );
  }
  adjust(field: 'quantity' | 'modifier', delta: -1 | 1, index = 0): void {
    if (!this.canAdjust(field, delta, index)) return;
    const control = this.activeGroups()[index]![field]();
    control.value.set(control.value() + delta);
    control.markAsTouched();
  }
  private resetForm(request: RollRequest): void {
    this.groupsForm().reset(
      request.groups.map((group) => ({
        faces: String(group.faces),
        quantity: group.quantity,
        modifier: group.modifier,
      })),
    );
  }
  reset(): void {
    this.facade.service.reset();
    this.completedDisplay.set(null);
    this.retainedForRoll.set(null);
    this.retain.set(false);
    this.resetForm(this.initial);
  }
  cancel(): void {
    this.facade.service.cancel();
  }
  message(error: DiceError): string {
    return this.copy().errors[error.code];
  }
  ngOnDestroy(): void {
    this.destroyed = true;
  }
}
