import type { WeatherResponse } from "@weather/shared";
import { describeWeather } from "@/lib/weatherCodes";

export function CurrentWeather({ data }: { data: WeatherResponse }) {
  const { city, current, cached } = data;
  const info = describeWeather(current.weatherCode);
  const place = [city.name, city.admin1, city.country].filter(Boolean).join(", ");

  return (
    <section className="rounded-2xl bg-white/15 p-6 text-white backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-medium">{place}</h2>
        {cached && (
          <span className="shrink-0 rounded-full bg-white/20 px-2 py-1 text-xs">em cache</span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <span className="text-6xl" aria-hidden>
          {info.emoji}
        </span>
        <div>
          <p className="text-6xl font-semibold leading-none">{Math.round(current.temperature)}°</p>
          <p className="mt-1 text-white/90">{info.label}</p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-3 text-center text-sm">
        <Stat label="Sensação" value={`${Math.round(current.apparentTemperature)}°`} />
        <Stat label="Umidade" value={`${current.humidity}%`} />
        <Stat label="Vento" value={`${Math.round(current.windSpeed)} km/h`} />
      </dl>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/10 p-3">
      <dt className="text-white/70">{label}</dt>
      <dd className="mt-1 text-lg font-medium">{value}</dd>
    </div>
  );
}
