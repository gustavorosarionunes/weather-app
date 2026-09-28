"use client";

import type { HourlyPoint } from "@weather/shared";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function HourlyChart({ hourly }: { hourly: HourlyPoint[] }) {
  const data = hourly.map((h) => ({
    hour: h.time.slice(11, 16), // "2026-09-28T14:00" -> "14:00"
    temperature: Math.round(h.temperature),
    rain: h.precipitationProbability,
  }));

  return (
    <section className="rounded-2xl bg-white/15 p-6 text-white backdrop-blur">
      <h3 className="mb-4 font-medium">Próximas 24 horas</h3>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="hour" stroke="#ffffffaa" tickLine={false} interval={3} fontSize={12} />
            <YAxis stroke="#ffffffaa" tickLine={false} axisLine={false} fontSize={12} unit="°" />
            <Tooltip
              formatter={(value: number, name: string) =>
                name === "temperature" ? [`${value}°C`, "Temperatura"] : [`${value}%`, "Chuva"]
              }
              contentStyle={{ borderRadius: 12, border: "none", backgroundColor: "#ffffff" }}
              labelStyle={{ color: "#0f172a", fontWeight: 600 }}
              itemStyle={{ color: "#334155" }}
            />
            <Area
              type="monotone"
              dataKey="temperature"
              stroke="#ffffff"
              strokeWidth={2}
              fill="url(#tempFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
