import type { City, WeatherQuery, WeatherResponse } from "@weather/shared";
import { TTLCache } from "../../lib/cache.js";
import { env } from "../../lib/env.js";
import { AppError } from "../../lib/errors.js";
import { fetchForecast, searchCities } from "../../lib/openMeteo.js";

const ttlMs = env.WEATHER_CACHE_TTL_SECONDS * 1000;

const weatherCache = new TTLCache<Omit<WeatherResponse, "cached">>(ttlMs);
const geoCache = new TTLCache<City[]>(ttlMs * 6);

export async function geocode(query: string): Promise<City[]> {
  const key = query.toLowerCase();
  const hit = geoCache.get(key);
  if (hit) return hit;
  const cities = await searchCities(query);
  geoCache.set(key, cities);
  return cities;
}

export async function getWeather(q: WeatherQuery): Promise<WeatherResponse> {
  const hasCoords = q.latitude !== undefined && q.longitude !== undefined;
  const key = hasCoords ? `${q.latitude},${q.longitude}` : q.city.toLowerCase();

  const hit = weatherCache.get(key);
  if (hit) return { ...hit, cached: true };

  let city: City;
  if (hasCoords) {
    city = {
      name: q.city,
      country: q.country ?? "",
      admin1: q.admin1 || undefined,
      latitude: q.latitude as number,
      longitude: q.longitude as number,
    };
  } else {
    const [first] = await geocode(q.city);
    if (!first) throw new AppError(404, "Cidade não encontrada", "CITY_NOT_FOUND");
    city = first;
  }

  const forecast = await fetchForecast(city);
  weatherCache.set(key, forecast);
  return { ...forecast, cached: false };
}
