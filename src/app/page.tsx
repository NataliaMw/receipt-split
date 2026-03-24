"use client";

import { useState, useCallback } from "react";
import { ReceiptItem, Person } from "@/lib/types";
import ReceiptUploader from "@/components/ReceiptUploader";
import PeopleManager from "@/components/PeopleManager";
import ItemList from "@/components/ItemList";
import SplitSummary from "@/components/SplitSummary";

export default function Home() {
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tax, setTax] = useState<number | null>(null);
  const [tip, setTip] = useState<number | null>(null);

  const handleUpload = useCallback(async (base64: string, mediaType: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, mediaType }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to extract receipt");
      }

      const data = await res.json();

      const extractedItems: ReceiptItem[] = data.items.map(
        (item: { name: string; price: number }, index: number) => ({
          id: `item-${index}-${Date.now()}`,
          name: item.name,
          price: item.price,
          assignedTo: [],
        })
      );

      setItems(extractedItems);
      setTax(data.tax);
      setTip(data.tip);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAddPerson = useCallback((name: string) => {
    setPeople((prev) => [
      ...prev,
      { id: `person-${Date.now()}`, name },
    ]);
  }, []);

  const handleRemovePerson = useCallback((id: string) => {
    setPeople((prev) => prev.filter((p) => p.id !== id));
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        assignedTo: item.assignedTo.filter((pid) => pid !== id),
      }))
    );
  }, []);

  const handleToggleAssignment = useCallback(
    (itemId: string, personId: string) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          const isAssigned = item.assignedTo.includes(personId);
          return {
            ...item,
            assignedTo: isAssigned
              ? item.assignedTo.filter((id) => id !== personId)
              : [...item.assignedTo, personId],
          };
        })
      );
    },
    []
  );

  const handleAssignAll = useCallback(() => {
    const allPersonIds = people.map((p) => p.id);
    setItems((prev) =>
      prev.map((item) => ({ ...item, assignedTo: allPersonIds }))
    );
  }, [people]);

  const handleClearAssignments = useCallback(() => {
    setItems((prev) =>
      prev.map((item) => ({ ...item, assignedTo: [] }))
    );
  }, []);

  return (
    <main className="flex-1 bg-stone-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Receipt Split</h1>
          <p className="text-gray-500 mt-1">
            Upload a receipt, assign items, split the bill
          </p>
        </header>

        <div className="space-y-6">
          <ReceiptUploader onUpload={handleUpload} isLoading={isLoading} />

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <PeopleManager
            people={people}
            onAddPerson={handleAddPerson}
            onRemovePerson={handleRemovePerson}
          />

          {items.length > 0 && people.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={handleAssignAll}
                className="px-3 py-1.5 text-xs font-medium bg-amber-100 text-amber-700
                           rounded-lg hover:bg-amber-200 transition-colors"
              >
                Assign all to everyone
              </button>
              <button
                onClick={handleClearAssignments}
                className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-600
                           rounded-lg hover:bg-gray-200 transition-colors"
              >
                Clear assignments
              </button>
            </div>
          )}

          <ItemList
            items={items}
            people={people}
            onToggleAssignment={handleToggleAssignment}
            tax={tax}
            tip={tip}
          />

          <SplitSummary items={items} people={people} tax={tax} tip={tip} />
        </div>
      </div>
    </main>
  );
}
