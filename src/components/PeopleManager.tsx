"use client";

import { useState } from "react";
import { Person } from "@/lib/types";

interface PeopleManagerProps {
  people: Person[];
  onAddPerson: (name: string) => void;
  onRemovePerson: (id: string) => void;
}

export default function PeopleManager({
  people,
  onAddPerson,
  onRemovePerson,
}: PeopleManagerProps) {
  const [name, setName] = useState("");

  const handleAdd = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddPerson(trimmed);
    setName("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAdd();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">People</h2>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a person..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm
                     focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
        />
        <button
          onClick={handleAdd}
          disabled={!name.trim()}
          className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium
                     hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed
                     transition-colors"
        >
          Add
        </button>
      </div>

      {people.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-2">
          Add people to start splitting
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {people.map((person) => (
            <span
              key={person.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50
                         text-amber-800 rounded-full text-sm font-medium border border-amber-200"
            >
              {person.name}
              <button
                onClick={() => onRemovePerson(person.id)}
                className="w-4 h-4 rounded-full flex items-center justify-center
                           hover:bg-amber-200 transition-colors text-amber-600"
              >
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
