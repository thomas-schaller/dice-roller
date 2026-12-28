import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DICE_ROLLER, DICE_ANIMATION } from '@thomas-schaller/dice-angular';
import {
  DiceError,
  type DiceAnimationPort,
  type DiceRollerPort,
} from '@thomas-schaller/dice-contracts';
import { DiceRoller } from './dice-roller';
const result = { groups: [{ faces: 6 as const, values: [4], modifier: 0, total: 4 }], total: 4 };
const roll = vi.fn<DiceRollerPort['roll']>();
const animate = vi.fn<DiceAnimationPort['animate']>();
beforeEach(() => {
  roll.mockReset().mockResolvedValue(result);
  animate.mockReset().mockResolvedValue(undefined);
  TestBed.configureTestingModule({
    providers: [
      { provide: DICE_ROLLER, useValue: { roll } },
      { provide: DICE_ANIMATION, useValue: { animate } },
    ],
  });
});
async function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(DiceRoller);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  await fixture.whenStable();
  return {
    fixture,
    component: fixture.componentInstance,
    element: fixture.nativeElement as HTMLElement,
  };
}
describe('Lanceur réutilisable', () => {
  it('initialise 1D6 sans lancer et transmet le résultat immuable une seule fois', async () => {
    const { fixture, component, element } = await render();
    const rolled = vi.fn();
    component.rolled.subscribe(rolled);
    expect(roll).not.toHaveBeenCalled();
    const { faces, quantity, modifier } = component.form().value();
    expect({ faces, quantity, modifier }).toEqual({ faces: '6', quantity: 1, modifier: 0 });
    await component.start();
    fixture.detectChanges();
    expect(rolled).toHaveBeenCalledTimes(1);
    expect(Object.isFrozen(rolled.mock.calls[0]?.[0])).toBe(true);
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('4');
    expect(element.querySelector('.result dice-face')?.getAttribute('aria-label')).toBe(
      'Dé à 6 faces : 4',
    );
    expect(element.querySelectorAll('.result dice-face svg circle')).toHaveLength(4);
  });
  it.each([
    { editable: true, autoRoll: false, calls: 0 },
    { editable: false, autoRoll: false, calls: 0 },
    { editable: false, autoRoll: true, calls: 1 },
    { editable: true, autoRoll: true, calls: 0 },
  ])('respecte la combinaison $editable/$autoRoll', async ({ editable, autoRoll, calls }) => {
    const { component } = await render({ editable, autoRoll });
    expect(roll).toHaveBeenCalledTimes(calls);
    expect(component.configurationError() !== null).toBe(editable && autoRoll);
  });
  it('déclenche autoRoll une seule fois par activation', async () => {
    const { fixture } = await render({ editable: false, autoRoll: true });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentRef.setInput('language', 'en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(roll).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('autoRoll', false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentRef.setInput('autoRoll', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(roll).toHaveBeenCalledTimes(2);
  });
  it('diffère une activation automatique jusqu’à la fin du lancer courant', async () => {
    const { fixture, component } = await render();
    let finish!: (value: typeof result) => void;
    roll.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const current = component.start();
    fixture.componentRef.setInput('editable', false);
    fixture.componentRef.setInput('autoRoll', true);
    fixture.detectChanges();
    expect(roll).toHaveBeenCalledTimes(1);
    finish(result);
    await current;
    fixture.detectChanges();
    await fixture.whenStable();
    expect(roll).toHaveBeenCalledTimes(2);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(roll).toHaveBeenCalledTimes(2);
  });
  it('refuse explicitement plusieurs groupes sans troncature', async () => {
    const group = { faces: 6, quantity: 1, modifier: 0 };
    const { component, element } = await render({ request: { groups: [group, group] } });
    await component.start();
    expect(roll).not.toHaveBeenCalled();
    expect(element.querySelector('[role="alert"]')).not.toBeNull();
  });
  it('refuse les champs hors limites avant de lancer', async () => {
    const { component } = await render();
    component.form.quantity().value.set(101);
    await component.start();
    expect(roll).not.toHaveBeenCalled();
    component.form.quantity().value.set(1.5);
    await component.start();
    expect(roll).not.toHaveBeenCalled();
  });
  it('incrémente et décrémente sans lancer les dés et respecte les bornes', async () => {
    const { component, fixture, element } = await render();
    const buttons = element.querySelectorAll<HTMLButtonElement>('.stepper button');
    expect(buttons).toHaveLength(4);
    expect(buttons[0]?.disabled).toBe(true);
    buttons[1]?.click();
    buttons[2]?.click();
    fixture.detectChanges();
    expect(component.form.quantity().value()).toBe(2);
    expect(component.form.modifier().value()).toBe(-1);
    component.form.quantity().value.set(100);
    fixture.detectChanges();
    expect(buttons[1]?.disabled).toBe(true);
    component.form.modifier().value.set(-2147483648);
    fixture.detectChanges();
    expect(buttons[2]?.disabled).toBe(true);
    expect(roll).not.toHaveBeenCalled();
  });
  it('refuse une saisie numérique vide avec Signal Forms en zoneless', async () => {
    const { component, fixture, element } = await render();
    const input = element.querySelector<HTMLInputElement>('input[type="number"]')!;
    expect(input.min).toBe('1');
    expect(input.max).toBe('100');
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.form.quantity().invalid()).toBe(true);
    expect(component.form().invalid()).toBe(true);
    await component.start();
    expect(roll).not.toHaveBeenCalled();
  });
  it.each(['simple', 'modifier', 'advanced'] as const)(
    'cumule les lancers en mode %s sans cumuler les événements',
    async (mode) => {
      const { component, fixture, element } = await render({ mode });
      const rolled = vi.fn();
      component.rolled.subscribe(rolled);
      const retain = element.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      expect(retain.checked).toBe(false);
      expect(element.textContent).not.toContain('Réinitialiser');

      await component.start();
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('4');

      retain.click();
      fixture.detectChanges();
      const second = {
        groups: [{ faces: 8 as const, values: [5], modifier: 0, total: 5 }],
        total: 5,
      };
      component.form.faces().value.set('8');
      roll.mockResolvedValue(second);
      await component.start();
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('9');
      expect(element.querySelectorAll('.result dice-face')).toHaveLength(2);
      expect(rolled).toHaveBeenNthCalledWith(2, second);
      expect(component.state().result).toEqual(second);

      await component.start();
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('14');
      expect(rolled).toHaveBeenNthCalledWith(3, second);

      retain.click();
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('14');
      await component.start();
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('5');
      expect(element.querySelectorAll('.result dice-face')).toHaveLength(1);
      expect(rolled).toHaveBeenCalledTimes(4);
      expect(rolled).toHaveBeenNthCalledWith(4, second);
    },
  );
  it('préserve le cumul en cas d’échec ou d’annulation avant acceptation', async () => {
    const { component, fixture, element } = await render();
    await component.start();
    fixture.detectChanges();
    const retain = element.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    retain.click();
    fixture.detectChanges();
    await component.start();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('8');

    roll.mockRejectedValueOnce(new DiceError('NETWORK_ERROR'));
    await component.start();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('8');

    roll.mockReturnValueOnce(new Promise(() => {}));
    const operation = component.start();
    fixture.detectChanges();
    expect(retain.disabled).toBe(true);
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('8');
    component.cancel();
    await operation;
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('8');

    await component.start();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('12');
  });
  it('cumule les groupes et modificateurs et accepte de passer la présentation', async () => {
    const { component, fixture, element } = await render({ mode: 'advanced' });
    await component.start();
    fixture.detectChanges();
    element.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    fixture.detectChanges();

    component.form.modifier().value.set(-2);
    component.addGroup();
    fixture.detectChanges();
    component.groupsForm[1]!.faces().value.set('20');
    component.groupsForm[1]!.modifier().value.set(1);
    const latest = {
      groups: [
        { faces: 6 as const, values: [4], modifier: -2, total: 2 },
        { faces: 20 as const, values: [10], modifier: 1, total: 11 },
      ],
      total: 13,
    };
    roll.mockResolvedValueOnce(latest);
    animate.mockReturnValueOnce(new Promise(() => {}));
    const rolled = vi.fn();
    component.rolled.subscribe(rolled);

    const operation = component.start();
    await vi.waitFor(() => expect(component.state().phase).toBe('ANIMATING'));
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('17');
    expect(element.querySelectorAll('.result-heading')).toHaveLength(3);
    expect(rolled).not.toHaveBeenCalled();

    component.cancel();
    await operation;
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('17');
    expect(rolled).toHaveBeenCalledExactlyOnceWith(latest);
  });
  it('masque la conservation pour une demande imposée par un hôte', async () => {
    const { element } = await render({ editable: false });
    expect(element.querySelector('input[type="checkbox"]')).toBeNull();
  });
  it('conserve le dernier résultat après une erreur et le supprime à la réinitialisation', async () => {
    const { component, fixture, element } = await render();
    await component.start();
    const failure = vi.fn();
    component.rollFailed.subscribe(failure);
    roll.mockRejectedValue(new DiceError('NETWORK_ERROR'));
    await component.start();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('4');
    expect(failure).toHaveBeenCalledTimes(1);
    component.form.quantity().value.set(5);
    component.reset();
    fixture.detectChanges();
    expect(component.form.quantity().value()).toBe(1);
    expect(element.querySelector('[data-testid="roll-total"]')).toBeNull();
  });
  it('émet cancelled avant acceptation du résultat', async () => {
    const { component, fixture, element } = await render();
    roll.mockReturnValue(new Promise(() => {}));
    const cancelled = vi.fn();
    const rolled = vi.fn();
    component.cancelled.subscribe(cancelled);
    component.rolled.subscribe(rolled);
    const operation = component.start();
    fixture.detectChanges();
    expect(element.querySelectorAll('input[type="radio"]:disabled')).toHaveLength(7);
    expect(element.querySelector('.result')?.getAttribute('aria-busy')).toBe('true');
    expect(element.querySelector('[role="status"]')?.closest('[aria-busy="true"]')).toBeNull();
    component.cancel();
    await operation;
    expect(cancelled).toHaveBeenCalledTimes(1);
    expect(rolled).not.toHaveBeenCalled();
  });
  it('ne transmet aucun événement après destruction externe', async () => {
    const { component, fixture } = await render();
    roll.mockReturnValue(new Promise(() => {}));
    const rolled = vi.fn();
    const cancelled = vi.fn();
    component.rolled.subscribe(rolled);
    component.cancelled.subscribe(cancelled);
    const operation = component.start();
    fixture.destroy();
    await operation;
    expect(rolled).not.toHaveBeenCalled();
    expect(cancelled).not.toHaveBeenCalled();
  });
  it.each([
    [0, '00 · 0'],
    [1, '00 · 1'],
    [9, '00 · 9'],
    [10, '10 · 0'],
    [42, '40 · 2'],
    [99, '90 · 9'],
  ])('affiche D100=%i avec ses deux D10', async (value, label) => {
    const { component, fixture, element } = await render({
      request: { groups: [{ faces: 100, quantity: 1, modifier: 0 }] },
    });
    roll.mockResolvedValue({
      groups: [{ faces: 100, values: [value], modifier: 0, total: value }],
      total: value,
    });
    await component.start();
    fixture.detectChanges();
    expect(element.querySelector('.result dice-face')?.getAttribute('aria-label')).toBe(
      `Dé à 100 faces : ${value}`,
    );
    expect(element.querySelectorAll('.result svg')).toHaveLength(2);
    const displayedValues = Array.from(element.querySelectorAll('.result dice-face svg text')).map(
      (text) => text.textContent?.trim(),
    );
    expect(displayedValues).toEqual(label.split(' · '));
  });
  it('isole réellement les états de deux lanceurs', async () => {
    const first = await render();
    const second = await render();
    expect(first.component.facade.service).not.toBe(second.component.facade.service);
    await first.component.start();
    expect(first.component.state().result).toEqual(result);
    expect(second.component.state().result).toBeNull();
  });
  it('traduit le nom du lanceur sans perdre le résultat ni relancer les dés', async () => {
    const { component, fixture, element } = await render();
    await component.start();
    fixture.detectChanges();
    expect(element.querySelector('.roller')?.getAttribute('aria-label')).toBe('Lanceur de dés');
    fixture.componentRef.setInput('language', 'en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element.querySelector('.roller')?.getAttribute('aria-label')).toBe('Dice Roller');
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('4');
    fixture.componentRef.setInput('language', 'fr');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element.querySelector('.roller')?.getAttribute('aria-label')).toBe('Lanceur de dés');
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('4');
    expect(roll).toHaveBeenCalledTimes(1);
  });
  it('traduit les contrôles en anglais', async () => {
    const { element } = await render({ language: 'en' });
    expect(element.textContent).toContain('Roll the dice');
    expect(element.textContent).toContain('Keep');
    expect(element.lang).toBe('en');
  });
});
@Component({ standalone: true, imports: [DiceRoller], template: '<dice-roller /><dice-roller />' })
class Pair {}
it('crée deux instances dont les services et identifiants sont indépendants', async () => {
  const fixture = TestBed.createComponent(Pair);
  fixture.detectChanges();
  await fixture.whenStable();
  const elements = (fixture.nativeElement as HTMLElement).querySelectorAll('dice-roller');
  const inputs = (fixture.nativeElement as HTMLElement).querySelectorAll('input');
  expect(elements.length).toBe(2);
  elements[0]?.querySelector<HTMLInputElement>('input[value="12"]')?.click();
  fixture.detectChanges();
  expect(elements[0]?.querySelector('input[value="12"]:checked')).not.toBeNull();
  expect(elements[1]?.querySelector('input[value="6"]:checked')).not.toBeNull();
  expect(new Set(Array.from(inputs, (input) => input.id)).size).toBe(inputs.length);
});

describe('Sélecteur visuel', () => {
  it('propose les sept types sans lancer et conserve un seul choix', async () => {
    const { element, component, fixture } = await render();
    const radios = element.querySelectorAll<HTMLInputElement>('input[type=radio]');
    expect(Array.from(radios, (r) => r.value)).toEqual(['4', '6', '8', '10', '12', '20', '100']);
    expect(element.querySelectorAll('label dice-face[aria-hidden=true]')).toHaveLength(7);
    expect(radios[1]?.checked).toBe(true);
    const percentile = element.querySelector('label:has(input[value="100"])');
    expect(percentile?.querySelectorAll('svg')).toHaveLength(1);
    expect(percentile?.querySelector('svg text')?.textContent?.trim()).toBe('100');
    for (const radio of radios) {
      radio.click();
      fixture.detectChanges();
      expect(component.form.faces().value()).toBe(radio.value);
      expect(element.querySelectorAll('input:checked')).toHaveLength(1);
    }
    expect(roll).not.toHaveBeenCalled();
    component.reset();
    fixture.detectChanges();
    expect(radios[1]?.checked).toBe(true);
  });
  it('respecte le dé imposé en lecture seule', async () => {
    const { element } = await render({
      editable: false,
      request: { groups: [{ faces: 20, quantity: 1, modifier: 0 }] },
    });
    expect(element.querySelectorAll('input[type=radio]:disabled')).toHaveLength(7);
    expect(element.querySelector('input[value="20"]:checked')).not.toBeNull();
  });
});

describe('Modes de lancer', () => {
  it('masque le modificateur en mode simple et envoie zéro', async () => {
    const { component, fixture, element } = await render({
      mode: 'simple',
      request: { groups: [{ faces: 6, quantity: 1, modifier: 0 }] },
    });
    expect(element.querySelectorAll('input[type="number"]')).toHaveLength(1);
    expect(element.querySelector('select')).toBeNull();
    component.form.modifier().value.set(5);
    await component.start();
    fixture.detectChanges();
    expect(roll.mock.calls[0]?.[0]).toEqual({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });
  });
  it('lance plusieurs groupes en une seule demande et conserve le résultat global', async () => {
    const { component, fixture, element } = await render({ mode: 'advanced' });
    component.form.quantity().value.set(2);
    component.form.modifier().value.set(1);
    component.addGroup();
    fixture.detectChanges();
    component.groupsForm[1]!.faces().value.set('20');
    component.groupsForm[1]!.modifier().value.set(-2);
    roll.mockResolvedValue({
      groups: [
        { faces: 6, values: [4, 3], modifier: 1, total: 8 },
        { faces: 20, values: [12], modifier: -2, total: 10 },
      ],
      total: 18,
    });
    await component.start();
    fixture.detectChanges();
    expect(roll).toHaveBeenCalledTimes(1);
    expect(roll.mock.calls[0]?.[0]).toEqual({
      groups: [
        { faces: 6, quantity: 2, modifier: 1 },
        { faces: 20, quantity: 1, modifier: -2 },
      ],
    });
    expect(element.querySelectorAll('.result-heading')).toHaveLength(2);
    expect(element.querySelector('[data-testid="roll-total"]')?.textContent).toBe('18');
  });
  it('préserve les champs masqués lors du changement de mode, sans lancer', async () => {
    const { component, fixture, element } = await render({ showModeSelector: true });
    component.form.modifier().value.set(3);
    component.changeMode('advanced');
    component.addGroup();
    fixture.detectChanges();
    component.groupsForm[1]!.faces().value.set('20');
    component.changeMode('simple');
    fixture.detectChanges();
    expect(element.querySelectorAll('input[type="number"]')).toHaveLength(1);
    component.changeMode('advanced');
    fixture.detectChanges();
    expect(component.form.modifier().value()).toBe(3);
    expect(component.groupsForm[1]!.faces().value()).toBe('20');
    expect(roll).not.toHaveBeenCalled();
    component.removeGroup(1);
    fixture.detectChanges();
    expect(component.activeGroups()).toHaveLength(1);
    expect(component.canRemoveGroup()).toBe(false);
  });
  it('refuse un groupe avancé invalide et limite le nombre de groupes', async () => {
    const { component } = await render({ mode: 'advanced' });
    component.addGroup();
    component.groupsForm[1]!.quantity().value.set(101);
    await component.start();
    expect(roll).not.toHaveBeenCalled();
    for (let index = 0; index < 25; index++) component.addGroup();
    expect(component.activeGroups()).toHaveLength(20);
    expect(component.canAddGroup()).toBe(false);
  });
  it('permet le lancer automatique d’une demande avancée imposée par un hôte', async () => {
    const request = {
      groups: [
        { faces: 6, quantity: 1, modifier: 0 },
        { faces: 20, quantity: 1, modifier: 2 },
      ],
    };
    roll.mockResolvedValue({
      groups: [
        { faces: 6, values: [4], modifier: 0, total: 4 },
        { faces: 20, values: [10], modifier: 2, total: 12 },
      ],
      total: 16,
    });
    const { component, element } = await render({
      mode: 'advanced',
      request,
      editable: false,
      autoRoll: true,
    });
    expect(component.configurationError()).toBeNull();
    expect(roll).toHaveBeenCalledTimes(1);
    expect(roll.mock.calls[0]?.[0]).toEqual(request);
    expect(element.querySelectorAll('input[type="radio"]:disabled')).toHaveLength(14);
  });
});
