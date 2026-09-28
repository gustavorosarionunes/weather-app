"use client";

import type { City } from "@weather/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavorite, listFavorites, removeFavorite } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  currentCity?: City;
  onSelect: (city: City) => void;
}

export function FavoritesPanel({ currentCity, onSelect }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: favorites = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: listFavorites,
    enabled: !!user,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["favorites"] });
  const addMutation = useMutation({ mutationFn: addFavorite, onSuccess: invalidate });
  const removeMutation = useMutation({ mutationFn: removeFavorite, onSuccess: invalidate });

  if (!user) return null;

  const isSaved =
    !!currentCity &&
    favorites.some(
      (f) => f.latitude === currentCity.latitude && f.longitude === currentCity.longitude,
    );

  return (
    <section className="rounded-2xl bg-white/15 p-5 text-white backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-medium">Favoritos</h2>
        {currentCity && (
          <button
            onClick={() =>
              addMutation.mutate({
                name: currentCity.name,
                country: currentCity.country,
                admin1: currentCity.admin1 ?? null,
                latitude: currentCity.latitude,
                longitude: currentCity.longitude,
              })
            }
            disabled={isSaved || addMutation.isPending}
            className="shrink-0 rounded-lg bg-white/20 px-3 py-1 text-sm hover:bg-white/30 disabled:opacity-50"
          >
            {isSaved ? "★ Salvo" : "☆ Salvar cidade atual"}
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <p className="mt-3 text-sm text-white/70">Nenhum favorito ainda.</p>
      ) : (
        <ul className="mt-3 divide-y divide-white/10">
          {favorites.map((f) => (
            <li key={f.id} className="flex items-center justify-between py-2">
              <button
                onClick={() =>
                  onSelect({
                    name: f.name,
                    country: f.country,
                    admin1: f.admin1 ?? undefined,
                    latitude: f.latitude,
                    longitude: f.longitude,
                  })
                }
                className="text-left hover:underline"
              >
                {f.name}
                {f.admin1 ? `, ${f.admin1}` : ""}
              </button>
              <button
                onClick={() => removeMutation.mutate(f.id)}
                aria-label={`Remover ${f.name} dos favoritos`}
                className="px-2 text-white/60 hover:text-white"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
