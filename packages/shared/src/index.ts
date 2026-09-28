import { z } from "zod";

// ---------- Auth ----------
const emailSchema = z.string().trim().toLowerCase().email("E-mail inválido").max(254);

export const registerSchema = z.object({
  email: emailSchema,
  // 72 é o limite de bytes do bcrypt
  password: z
    .string()
    .min(8, "A senha precisa ter pelo menos 8 caracteres")
    .max(72, "A senha pode ter no máximo 72 caracteres"),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha").max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface AuthUser {
  id: string;
  email: string;
}

// ---------- Clima ----------
export const geocodeQuerySchema = z.object({
  q: z.string().trim().min(2).max(80),
});

// Se latitude e longitude vierem, a API pula o geocoding (evita ambiguidade de nomes)
export const weatherQuerySchema = z.object({
  city: z.string().trim().min(2).max(80),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  country: z.string().trim().max(100).optional(),
  admin1: z.string().trim().max(100).optional(),
});

export type WeatherQuery = z.infer<typeof weatherQuerySchema>;

export interface City {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  precipitationProbability: number;
}

export interface DailyPoint {
  date: string;
  weatherCode: number;
  min: number;
  max: number;
  precipitationSum: number;
}

export interface WeatherResponse {
  city: City;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  cached: boolean;
}

// ---------- Favoritos e histórico ----------
export const favoriteInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  country: z.string().trim().max(100),
  admin1: z.string().trim().max(100).nullish(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type FavoriteInput = z.infer<typeof favoriteInputSchema>;

export interface FavoriteCity {
  id: string;
  name: string;
  country: string;
  admin1: string | null;
  latitude: number;
  longitude: number;
}

export interface HistoryEntry {
  id: string;
  query: string;
  searchedAt: string;
}
