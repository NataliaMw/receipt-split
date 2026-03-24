"use client";

import { ReceiptItem, Person, Split } from "@/lib/types";

interface SplitSummaryProps {
  items: ReceiptItem[];
  people: Person[];
  tax: number | null;
  tip: number | null;
}

function calculateSplits(
  items: ReceiptItem[],
  people: Person[],
  tax: number | null,
  tip: number | null
): Split[] {
  const itemsTotal = items.reduce((sum, item) => sum + item.price, 0);
  const extras = (tax ?? 0) + (tip ?? 0);

  return people.map((person) => {
    const personItems: { name: string; amount: number }[] = [];
    let personSubtotal = 0;

    items.forEach((item) => {
      if (item.assignedTo.includes(person.id)) {
        const share = item.price / item.assignedTo.length;
        personItems.push({ name: item.name, amount: share });
        personSubtotal += share;
      }
    });

    const proportionalExtras =
      itemsTotal > 0 ? (personSubtotal / itemsTotal) * extras : 0;

    return {
      personId: person.id,
      personName: person.name,
      items: personItems,
      total: personSubtotal + proportionalExtras,
    };
  });
}

export default function SplitSummary({
  items,
  people,
  tax,
  tip,
}: SplitSummaryProps) {
  if (people.length === 0 || items.length === 0) {
    return null;
  }

  const splits = calculateSplits(items, people, tax, tip);
  const hasAssignments = items.some((item) => item.assignedTo.length > 0);

  if (!hasAssignments) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Split Summary</h2>
        <p className="text-sm text-gray-400 text-center py-4">
          Assign items to people to see the split
        </p>
      </div>
    );
  }

  const unassigned = items.filter((item) => item.assignedTo.length === 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">Split Summary</h2>
      </div>

      <div className="divide-y divide-gray-100">
        {splits.map((split) => (
          <div key={split.personId} className="px-5 py-4">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-gray-800">
                {split.personName}
              </span>
              <span className="text-lg font-bold text-amber-600 tabular-nums">
                ${split.total.toFixed(2)}
              </span>
            </div>
            {split.items.length > 0 && (
              <div className="space-y-0.5">
                {split.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between text-xs text-gray-500"
                  >
                    <span>{item.name}</span>
                    <span className="tabular-nums">
                      ${item.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
                {(tax !== null || tip !== null) && split.total > 0 && (
                  <div className="flex justify-between text-xs text-gray-400 pt-0.5">
                    <span>+ proportional tax/tip</span>
                    <span className="tabular-nums">
                      ${(
                        split.total -
                        split.items.reduce((s, i) => s + i.amount, 0)
                      ).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {unassigned.length > 0 && (
        <div className="px-5 py-3 bg-red-50 border-t border-red-100">
          <p className="text-xs text-red-600 font-medium">
            {unassigned.length} item{unassigned.length > 1 ? "s" : ""} not
            assigned:{" "}
            {unassigned.map((i) => i.name).join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}
