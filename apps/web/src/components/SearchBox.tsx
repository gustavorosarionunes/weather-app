"use client";

import type { City } from "@weather/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { searchCities } from "@/lib/api";

interface Props {
  // string: texto livre digitado (a API faz o geocoding).
  // City: sugestão clicada, já com latitude/longitude (evita nomes ambíguos).
  onSelect: (input: string | City) => void;
}

export function SearchBox({ onSelect }: Props) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(text.trim());

  const { data: suggestions = [], isFetching } = useQuery({
    queryKey: ["geocode", debounced],
    queryFn: () => searchCities(debounced),
    enabled: debounced.length >= 2,
  });

  function choose(input: string | City) {
    onSelect(input);
    setText("");
    setOpen(false);
  }

  return (
    <div className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim().length >= 2) choose(text.trim());
        }}
      >
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          placeholder="Buscar cidade..."
          aria-label="Buscar cidade"
          className="w-full rounded-xl bg-white/90 px-4 py-3 text-slate-900 shadow outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-white"
        />
      </form>

      {open && debounced.length >= 2 && (
        <ul className="absolute z-10 mt-2 w-full overflow-hidden rounded-xl bg-white text-slate-900 shadow-lg">
          {isFetching && <li className="px-4 py-3 text-sm text-slate-500">Buscando...</li>}
          {!isFetching && suggestions.length === 0 && (
            <li className="px-4 py-3 text-sm text-slate-500">Nenhuma cidade encontrada</li>
          )}
          {suggestions.map((c) => (
            <li key={`${c.latitude}-${c.longitude}`}>
              {/* onMouseDown evita que o blur do input feche a lista antes do clique */}
              <button
                type="button"
                onMouseDown={() => choose(c)}
                className="block w-full px-4 py-3 text-left hover:bg-slate-100"
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-sm text-slate-500">
                  {[c.admin1, c.country].filter(Boolean).map((p) => `, ${p}`).join("")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
