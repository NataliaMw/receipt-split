"use client";

import { ReceiptItem, Person } from "@/lib/types";

interface ItemListProps {
  items: ReceiptItem[];
  people: Person[];
  onToggleAssignment: (itemId: string, personId: string) => void;
  tax: number | null;
  tip: number | null;
}

export default function ItemList({
  items,
  people,
  onToggleAssignment,
  tax,
  tip,
}: ItemListProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        <p className="text-gray-400">
          Upload a receipt to see items here
        </p>
      </div>
    );
  }

  const itemsTotal = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">Receipt Items</h2>
      </div>

      <div className="divide-y divide-gray-100">
        {items.map((item) => (
          <div key={item.id} className="px-5 py-3 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {item.name}
              </p>
              {people.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {people.map((person) => {
                    const isAssigned = item.assignedTo.includes(person.id);
                    return (
                      <button
                        key={person.id}
                        onClick={() => onToggleAssignment(item.id, person.id)}
                        className={`
                          px-2.5 py-0.5 rounded-full text-xs font-medium transition-all
                          ${
                            isAssigned
                              ? "bg-amber-500 text-white shadow-sm"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }
                        `}
                      >
                        {person.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <span className="text-sm font-semibold text-gray-700 tabular-nums whitespace-nowrap">
              ${item.price.toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <div className="px-5 py-3 bg-gray-50 border-t border-gray-200 space-y-1">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal</span>
          <span className="tabular-nums">${itemsTotal.toFixed(2)}</span>
        </div>
        {tax !== null && (
          <div className="flex justify-between text-sm text-gray-600">
            <span>Tax</span>
            <span className="tabular-nums">${tax.toFixed(2)}</span>
          </div>
        )}
        {tip !== null && (
          <div className="flex justify-between text-sm text-gray-600">
            <span>Tip</span>
            <span className="tabular-nums">${tip.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-base font-semibold text-gray-800 pt-1 border-t border-gray-300">
          <span>Total</span>
          <span className="tabular-nums">
            ${(itemsTotal + (tax ?? 0) + (tip ?? 0)).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
