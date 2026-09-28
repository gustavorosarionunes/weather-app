export type Theme = "clear" | "cloudy" | "rain" | "storm" | "snow" | "fog";

interface Description {
  label: string;
  emoji: string;
  theme: Theme;
}

// Códigos WMO usados pelo Open-Meteo
export function describeWeather(code: number): Description {
  if (code === 0) return { label: "Céu limpo", emoji: "☀️", theme: "clear" };
  if (code === 1) return { label: "Predominantemente limpo", emoji: "🌤️", theme: "clear" };
  if (code === 2) return { label: "Parcialmente nublado", emoji: "⛅", theme: "cloudy" };
  if (code === 3) return { label: "Nublado", emoji: "☁️", theme: "cloudy" };
  if (code === 45 || code === 48) return { label: "Neblina", emoji: "🌫️", theme: "fog" };
  if (code >= 51 && code <= 57) return { label: "Garoa", emoji: "🌦️", theme: "rain" };
  if (code >= 61 && code <= 67) return { label: "Chuva", emoji: "🌧️", theme: "rain" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: "Neve", emoji: "❄️", theme: "snow" };
  if (code >= 80 && code <= 82) return { label: "Pancadas de chuva", emoji: "🌦️", theme: "rain" };
  if (code === 95) return { label: "Trovoada", emoji: "⛈️", theme: "storm" };
  if (code === 96 || code === 99)
    return { label: "Trovoada com granizo", emoji: "⛈️", theme: "storm" };
  return { label: "Indefinido", emoji: "🌡️", theme: "cloudy" };
}

// Classes completas (o Tailwind precisa enxergar o texto inteiro)
export const themeGradients: Record<Theme, string> = {
  clear: "from-sky-400 to-blue-600",
  cloudy: "from-slate-400 to-slate-600",
  rain: "from-slate-600 to-blue-900",
  storm: "from-slate-800 to-purple-950",
  snow: "from-sky-200 to-slate-400",
  fog: "from-gray-300 to-gray-500",
};
