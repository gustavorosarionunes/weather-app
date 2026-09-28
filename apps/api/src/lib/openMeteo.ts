import type { City, WeatherResponse } from "@weather/shared";
import { AppError } from "./errors.js";

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function getJson<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch {
    throw new AppError(502, "Provedor de clima indisponível", "PROVIDER_UNAVAILABLE");
  }
  if (!res.ok) {
    throw new AppError(502, "Erro ao consultar o provedor de clima", "PROVIDER_ERROR");
  }
  return (await res.json()) as T;
}

export async function searchCities(query: string, count = 5): Promise<City[]> {
  const params = new URLSearchParams({
    name: query,
    count: String(count),
    language: "pt",
    format: "json",
  });
  const data = await getJson<{ results?: any[] }>(`${GEO_URL}?${params}`);
  return (data.results ?? []).map((r) => ({
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function fetchForecast(city: City): Promise<Omit<WeatherResponse, "cached">> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "auto",
    forecast_days: "7",
  });
  const d = await getJson<any>(`${FORECAST_URL}?${params}`);

  return {
    city,
    current: {
      temperature: d.current.temperature_2m,
      apparentTemperature: d.current.apparent_temperature,
      humidity: d.current.relative_humidity_2m,
      windSpeed: d.current.wind_speed_10m,
      weatherCode: d.current.weather_code,
    },
    // próximas 24 horas
    hourly: (d.hourly.time as string[]).slice(0, 24).map((time, i) => ({
      time,
      temperature: d.hourly.temperature_2m[i],
      precipitationProbability: d.hourly.precipitation_probability[i] ?? 0,
    })),
    daily: (d.daily.time as string[]).map((date, i) => ({
      date,
      weatherCode: d.daily.weather_code[i],
      min: d.daily.temperature_2m_min[i],
      max: d.daily.temperature_2m_max[i],
      precipitationSum: d.daily.precipitation_sum[i],
    })),
  };
}
