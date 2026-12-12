import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateSplits } from "./split.ts";
import type { Person, ReceiptItem } from "./types.ts";

const ana: Person = { id: "a", name: "Ana" };
const ben: Person = { id: "b", name: "Ben" };
const caro: Person = { id: "c", name: "Caro" };

const item = (id: string, price: number, assignedTo: string[]): ReceiptItem => ({
  id,
  name: id,
  price,
  assignedTo,
});

const sum = (values: number[]) => Math.round(values.reduce((a, b) => a + b, 0) * 100);

test("an item shared by three adds up to the cent", () => {
  const splits = calculateSplits([item("pizza", 10, ["a", "b", "c"])], [ana, ben, caro], null, null);
  assert.equal(sum(splits.map((s) => s.total)), 1000);
});

test("tax and tip follow each person's share of the subtotal", () => {
  const items = [item("pasta", 30, ["a"]), item("salad", 10, ["b"])];
  const splits = calculateSplits(items, [ana, ben], 4, 4);
  assert.equal(splits[0].total, 36);
  assert.equal(splits[1].total, 12);
});

test("extras are fully distributed when every item is assigned", () => {
  const items = [item("a", 7.33, ["a", "b"]), item("b", 12.01, ["b", "c"]), item("c", 3.5, ["c"])];
  const splits = calculateSplits(items, [ana, ben, caro], 2.17, 3.01);
  assert.equal(sum(splits.map((s) => s.total)), Math.round((7.33 + 12.01 + 3.5 + 2.17 + 3.01) * 100));
});

test("unassigned items do not charge anyone", () => {
  const splits = calculateSplits([item("a", 10, ["a"]), item("b", 10, [])], [ana, ben], 2, null);
  assert.equal(splits[0].total, 11);
  assert.equal(splits[1].total, 0);
});

test("nobody and nothing gives an empty result", () => {
  assert.deepEqual(calculateSplits([], [], null, null), []);
});
