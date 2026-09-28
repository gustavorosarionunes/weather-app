import type {
  AuthUser,
  City,
  FavoriteCity,
  FavoriteInput,
  HistoryEntry,
  LoginInput,
  RegisterInput,
  WeatherResponse,
} from "@weather/shared";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      credentials: "include", // envia/recebe o cookie httpOnly de sessão
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      ...init,
    });
  } catch {
    throw new Error("Não foi possível conectar à API. Ela está rodando?");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error?.message ?? "Erro ao consultar a API");
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ---------- Clima ----------
// Aceita um nome de cidade (a API faz o geocoding) ou uma cidade já resolvida
// (com latitude/longitude), o que evita pegar a cidade errada quando há
// nomes repetidos, como "Santa Cruz".
export function fetchWeather(input: string | City): Promise<WeatherResponse> {
  const params = new URLSearchParams();
  if (typeof input === "string") {
    params.set("city", input);
  } else {
    params.set("city", input.name);
    params.set("latitude", String(input.latitude));
    params.set("longitude", String(input.longitude));
    if (input.country) params.set("country", input.country);
    if (input.admin1) params.set("admin1", input.admin1);
  }
  return request<WeatherResponse>(`/weather?${params.toString()}`);
}

export const searchCities = (q: string) =>
  request<City[]>(`/weather/geocode?q=${encodeURIComponent(q)}`);

// ---------- Autenticação ----------
export const registerRequest = (input: RegisterInput) =>
  request<AuthUser>("/auth/register", { method: "POST", body: JSON.stringify(input) });

export const loginRequest = (input: LoginInput) =>
  request<AuthUser>("/auth/login", { method: "POST", body: JSON.stringify(input) });

export const logoutRequest = () => request<void>("/auth/logout", { method: "POST" });

export const meRequest = () => request<AuthUser>("/auth/me");

// ---------- Favoritos ----------
export const listFavorites = () => request<FavoriteCity[]>("/favorites");

export const addFavorite = (input: FavoriteInput) =>
  request<FavoriteCity>("/favorites", { method: "POST", body: JSON.stringify(input) });

export const removeFavorite = (id: string) =>
  request<void>(`/favorites/${id}`, { method: "DELETE" });

// ---------- Histórico ----------
export const listHistory = () => request<HistoryEntry[]>("/history");
