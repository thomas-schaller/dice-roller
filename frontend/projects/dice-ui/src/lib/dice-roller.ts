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
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { form, FormField, required, min, max, validate } from '@angular/forms/signals';
import { DiceRollerFacade, provideDiceRollerInstance } from '@thomas-schaller/dice-angular';
import {
  createRollRequest,
  DiceError,
  DICE_LIMITS,
  DICE_TYPES,
  normalizeDiceError,
  isDiceType,
  validateRollRequest,
  type DiceType,
  type RollRequest,
  type RollResult,
} from '@thomas-schaller/dice-contracts';
import { translations, type DiceLanguage } from './translations';
const DEFAULT_REQUEST = createRollRequest({ groups: [{ faces: 6, quantity: 1, modifier: 0 }] });
@Component({
  host: { '[attr.lang]': 'language()' },
  selector: 'dice-roller',
  standalone: true,
  imports: [FormField],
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
  readonly rolled = output<RollResult>();
  readonly rollFailed = output<DiceError>();
  readonly cancelled = output<void>();
  readonly configurationFailed = output<DiceError>();
  readonly facade = inject(DiceRollerFacade);
  readonly state = this.facade.state;
  readonly busy = computed(() => ['ROLLING', 'ANIMATING'].includes(this.state().phase));
  readonly copy = computed(() => translations[this.language()]);
  readonly faces = DICE_TYPES;
  private readonly model = signal({ faces: '6', quantity: 1, modifier: 0 });
  readonly form = form(this.model, (path) => {
    required(path.faces);
    validate(path.faces, ({ value }) =>
      DICE_TYPES.some((faces) => String(faces) === value()) ? null : { kind: 'diceType' },
    );
    required(path.quantity);
    min(path.quantity, 1);
    max(path.quantity, 100);
    validate(path.quantity, ({ value }) =>
      Number.isInteger(value()) ? null : { kind: 'integer' },
    );
    required(path.modifier);
    min(path.modifier, DICE_LIMITS.minModifier);
    max(path.modifier, DICE_LIMITS.maxModifier);
    validate(path.modifier, ({ value }) =>
      Number.isInteger(value()) ? null : { kind: 'integer' },
    );
  });
  readonly configurationError = computed(() => {
    try {
      validateRollRequest(this.request());
      if (this.request().groups.length !== 1 || (this.editable() && this.autoRoll()))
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
    this.form().markAsTouched();
    if (this.form().invalid()) return;
    const value = this.form().value();
    const faces = Number(value.faces);
    if (!isDiceType(faces)) return;
    const request = createRollRequest({
      groups: [{ faces, quantity: value.quantity, modifier: value.modifier }],
    });
    try {
      const result = await this.facade.service.roll(request);
      if (!this.destroyed) this.rolled.emit(result);
    } catch (error) {
      if (this.destroyed) return;
      const normalized = normalizeDiceError(error);
      if (normalized.code === 'CANCELLED') this.cancelled.emit();
      else this.rollFailed.emit(normalized);
    }
  }
  private resetForm(request: RollRequest): void {
    const group = request.groups[0]!;
    this.form().reset({
      faces: String(group.faces),
      quantity: group.quantity,
      modifier: group.modifier,
    });
  }
  reset(): void {
    this.facade.service.reset();
    this.resetForm(this.initial);
  }
  cancel(): void {
    this.facade.service.cancel();
  }
  message(error: DiceError): string {
    return this.copy().errors[error.code];
  }
  polygon(faces: DiceType): string {
    if (faces === 4) return '32,4 60,58 4,58';
    if (faces === 8) return '32,3 61,32 32,61 3,32';
    if (faces === 10 || faces === 100) return '32,3 60,24 49,58 15,58 4,24';
    if (faces === 12) return '16,5 48,5 62,32 48,59 16,59 2,32';
    if (faces === 20) return '32,3 60,18 60,46 32,61 4,46 4,18';
    return '6,6 58,6 58,58 6,58';
  }
  percentileTens(value: number): string {
    return String(value === 100 ? 0 : Math.floor(value / 10) * 10).padStart(2, '0');
  }
  percentile(value: number): string {
    return `${this.percentileTens(value)} · ${value % 10}`;
  }
  ngOnDestroy(): void {
    this.destroyed = true;
  }
}
