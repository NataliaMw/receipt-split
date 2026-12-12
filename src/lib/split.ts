import type { Person, ReceiptItem, Split } from "./types.ts";

const toCents = (dollars: number) => Math.round(dollars * 100);

function shareEvenly(cents: number, parts: number): number[] {
  const base = Math.floor(cents / parts);
  const remainder = cents - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < remainder ? 1 : 0));
}

function allocateByWeight(totalCents: number, weights: number[]): number[] {
  const weightSum = weights.reduce((a, b) => a + b, 0);
  if (weightSum === 0) return weights.map(() => 0);

  const exact = weights.map((w) => (totalCents * w) / weightSum);
  const floors = exact.map(Math.floor);
  let leftover = totalCents - floors.reduce((a, b) => a + b, 0);

  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);

  for (const { index } of byRemainder) {
    if (leftover === 0) break;
    floors[index] += 1;
    leftover -= 1;
  }
  return floors;
}

export function calculateSplits(
  items: ReceiptItem[],
  people: Person[],
  tax: number | null,
  tip: number | null
): Split[] {
  const itemsTotalCents = items.reduce((sum, item) => sum + toCents(item.price), 0);
  const extrasCents = toCents(tax ?? 0) + toCents(tip ?? 0);

  const perPerson = people.map((person) => ({
    person,
    items: [] as { name: string; cents: number }[],
    subtotalCents: 0,
  }));
  const slotById = new Map(perPerson.map((slot) => [slot.person.id, slot]));

  for (const item of items) {
    const owners = item.assignedTo
      .map((id) => slotById.get(id))
      .filter((slot) => slot !== undefined);
    if (owners.length === 0) continue;
    const shares = shareEvenly(toCents(item.price), owners.length);
    owners.forEach((slot, i) => {
      slot.items.push({ name: item.name, cents: shares[i] });
      slot.subtotalCents += shares[i];
    });
  }

  const assignedCents = perPerson.reduce((sum, slot) => sum + slot.subtotalCents, 0);
  const extrasToShare =
    itemsTotalCents > 0 ? Math.round((extrasCents * assignedCents) / itemsTotalCents) : 0;
  const extraShares = allocateByWeight(
    extrasToShare,
    perPerson.map((slot) => slot.subtotalCents)
  );

  return perPerson.map((slot, i) => ({
    personId: slot.person.id,
    personName: slot.person.name,
    items: slot.items.map((entry) => ({ name: entry.name, amount: entry.cents / 100 })),
    total: (slot.subtotalCents + extraShares[i]) / 100,
  }));
}
