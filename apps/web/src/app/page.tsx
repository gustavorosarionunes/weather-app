"use client";

import type { City } from "@weather/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CurrentWeather } from "@/components/CurrentWeather";
import { DailyForecast } from "@/components/DailyForecast";
import { FavoritesPanel } from "@/components/FavoritesPanel";
import { Header } from "@/components/Header";
import { HourlyChart } from "@/components/HourlyChart";
import { SearchBox } from "@/components/SearchBox";
import { ErrorMessage, LoadingSkeleton } from "@/components/States";
import { fetchWeather } from "@/lib/api";
import { describeWeather, themeGradients } from "@/lib/weatherCodes";

// string: cidade digitada de forma livre; City: sugestão selecionada (com coordenadas)
type Selection = string | City;

function selectionKey(selection: Selection): string {
  return typeof selection === "string"
    ? selection.toLowerCase()
    : `${selection.latitude},${selection.longitude}`;
}

export default function Home() {
  const [selection, setSelection] = useState<Selection>("São Paulo");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["weather", selectionKey(selection)],
    queryFn: () => fetchWeather(selection),
  });

  // o fundo muda conforme o clima atual
  const gradient = data
    ? themeGradients[describeWeather(data.current.weatherCode).theme]
    : "from-sky-400 to-blue-600";

  return (
    <main
      className={`min-h-screen bg-gradient-to-br ${gradient} px-4 py-8 transition-colors duration-700`}
    >
      <div className="mx-auto max-w-2xl space-y-4">
        <Header />

        <SearchBox onSelect={setSelection} />

        {isLoading && <LoadingSkeleton />}
        {isError && (
          <ErrorMessage
            message={error instanceof Error ? error.message : "Erro desconhecido"}
            onRetry={() => refetch()}
          />
        )}
        {data && (
          <>
            <CurrentWeather data={data} />
            <FavoritesPanel currentCity={data.city} onSelect={setSelection} />
            <HourlyChart hourly={data.hourly} />
            <DailyForecast daily={data.daily} />
          </>
        )}
      </div>
    </main>
  );
}
