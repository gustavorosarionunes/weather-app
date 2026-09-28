import type { DailyPoint } from "@weather/shared";
import { describeWeather } from "@/lib/weatherCodes";

function weekday(date: string, index: number) {
  if (index === 0) return "Hoje";
  // "T00:00:00" evita que o fuso horário mude o dia
  return new Date(`${date}T00:00:00`)
    .toLocaleDateString("pt-BR", { weekday: "short" })
    .replace(".", "");
}

export function DailyForecast({ daily }: { daily: DailyPoint[] }) {
  return (
    <section className="rounded-2xl bg-white/15 p-6 text-white backdrop-blur">
      <h3 className="mb-2 font-medium">Próximos 7 dias</h3>
      <ul className="divide-y divide-white/10">
        {daily.map((d, i) => {
          const info = describeWeather(d.weatherCode);
          return (
            <li key={d.date} className="flex items-center gap-3 py-3">
              <span className="w-12 capitalize">{weekday(d.date, i)}</span>
              <span className="text-2xl" title={info.label}>
                {info.emoji}
              </span>
              <span className="flex-1 text-sm text-white/70">
                {d.precipitationSum > 0 ? `${d.precipitationSum.toFixed(1)} mm` : ""}
              </span>
              <span className="text-white/70">{Math.round(d.min)}°</span>
              <span className="w-10 text-right font-medium">{Math.round(d.max)}°</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
