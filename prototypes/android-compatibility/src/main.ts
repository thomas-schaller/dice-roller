import { Capacitor, registerPlugin } from '@capacitor/core';

interface GroupRequest {
    faces: number;
    quantity: number;
    modifier: number;
}

interface GroupResult {
    faces: number;
    values: number[];
    modifier: number;
    total: number;
}

interface RollResult {
    groups: GroupResult[];
    total: number;
}

interface DiceRollerPlugin {
    roll(request: { groups: GroupRequest[] }): Promise<unknown>;
}

function element<T extends Element>(selector: string, type: { new(): T }): T {
    const found = document.querySelector(selector);
    if (!(found instanceof type)) {
        throw new Error(`Interface incomplète : ${selector}`);
    }
    return found;
}

const diceRoller = registerPlugin<DiceRollerPlugin>('DiceRoller');
const status = element('#status', HTMLParagraphElement);
const form = element('#roll-form', HTMLFormElement);
const controls = element('#controls', HTMLFieldSetElement);
const groups = element('#groups', HTMLDivElement);
const addGroup = element('#add-group', HTMLButtonElement);
const template = element('#group-template', HTMLTemplateElement);
const result = element('#result', HTMLDivElement);

status.textContent = `Plateforme : ${Capacitor.getPlatform()}`;
appendGroup();
controls.disabled = Capacitor.getPlatform() !== 'android';
if (controls.disabled) {
    result.textContent = 'Le lancer natif est disponible dans l’application Android.';
}

addGroup.addEventListener('click', appendGroup);
form.addEventListener('submit', event => {
    event.preventDefault();
    if (!controls.disabled) void roll();
});

function appendGroup(): void {
    if (groups.children.length >= 20) return;
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    const row = fragment.querySelector('fieldset');
    const remove = fragment.querySelector('button');
    if (row === null || remove === null) throw new Error('Modèle de groupe incomplet');
    remove.addEventListener('click', () => {
        if (groups.children.length > 1) row.remove();
        refreshGroups();
    });
    groups.append(fragment);
    refreshGroups();
}

function refreshGroups(): void {
    addGroup.disabled = groups.children.length >= 20;
    groups.querySelectorAll('fieldset').forEach((row, index) => {
        const legend = row.querySelector('legend');
        const remove = row.querySelector('button');
        if (legend !== null) legend.textContent = `Groupe ${index + 1}`;
        if (remove !== null) remove.disabled = groups.children.length === 1;
    });
}

function readGroups(): GroupRequest[] {
    return Array.from(groups.querySelectorAll('fieldset'), row => {
        const quantity = row.querySelector<HTMLInputElement>('[name="quantity"]');
        const faces = row.querySelector<HTMLSelectElement>('[name="faces"]');
        const modifier = row.querySelector<HTMLInputElement>('[name="modifier"]');
        if (quantity === null || faces === null || modifier === null) {
            throw new Error('Groupe incomplet');
        }
        return { faces: Number(faces.value), quantity: quantity.valueAsNumber, modifier: modifier.valueAsNumber };
    });
}

function object(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function validateResult(value: unknown, request: GroupRequest[]): asserts value is RollResult {
    const invalid = (): never => { throw new Error('Le moteur natif a retourné un résultat invalide.'); };
    if (!object(value)) return invalid();
    const returnedGroups: unknown = value['groups'];
    if (!Array.isArray(returnedGroups) || returnedGroups.length !== request.length) return invalid();
    let total = 0;
    returnedGroups.forEach((group: unknown, index: number) => {
        const expected = request[index];
        if (expected === undefined || !object(group)) return invalid();
        const values: unknown = group['values'];
        if (group['faces'] !== expected.faces || group['modifier'] !== expected.modifier ||
            !Array.isArray(values) || values.length !== expected.quantity) return invalid();
        let sum = expected.modifier;
        for (const rolled of values) {
            if (typeof rolled !== 'number' || !Number.isInteger(rolled) || rolled < 1 || rolled > expected.faces) return invalid();
            sum += rolled;
        }
        if (group['total'] !== sum) return invalid();
        total += sum;
    });
    if (value['total'] !== total) invalid();
}

async function roll(): Promise<void> {
    const request = readGroups();
    controls.disabled = true;
    result.textContent = 'Lancer en cours…';
    try {
        const rolled = await diceRoller.roll({ groups: request });
        validateResult(rolled, request);
        result.replaceChildren();
        rolled.groups.forEach((group, index) => {
            const line = document.createElement('p');
            const modifier = group.modifier < 0 ? ` − ${Math.abs(group.modifier)}` : ` + ${group.modifier}`;
            line.textContent = `Groupe ${index + 1} — ${group.values.length}d${group.faces}${modifier} : [${group.values.join(', ')}] → ${group.total}`;
            result.append(line);
        });
        const total = document.createElement('p');
        total.textContent = `Total : ${rolled.total}`;
        result.append(total);
    } catch (error: unknown) {
        result.textContent = error instanceof Error ? error.message : 'Le lancer natif a échoué.';
    } finally {
        controls.disabled = false;
    }
}
