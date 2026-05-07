"use client";

import { motion } from "framer-motion";
import { Clock3, Languages, MapPin, Users, X } from "lucide-react";
import type { Capital } from "@/data/capitals";

type CapitalInfoCardProps = {
  capital: Capital;
  onClose: () => void;
};

export function CapitalInfoCard({ capital, onClose }: CapitalInfoCardProps) {
  const facts = [
    { icon: Users, label: "人口", value: capital.population },
    { icon: Languages, label: "官方語言", value: capital.officialLanguage },
    { icon: Clock3, label: "時區", value: capital.timezone },
  ];

  return (
    <motion.aside
      initial={{ opacity: 0, x: 32, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="pointer-events-auto w-full max-w-md rounded-lg border border-white/15 bg-slate-950/72 p-5 shadow-2xl backdrop-blur-2xl"
      aria-label={`${capital.capital} 詳細介紹`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-white/10 text-3xl" aria-hidden="true">
            {capital.flag}
          </div>
          <div className="min-w-0">
            <p className="text-sm text-cyan-100">{capital.country}</p>
            <h2 className="truncate text-2xl font-semibold text-white">{capital.capital}</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label="關閉首都資訊"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-md border border-white/10 bg-white/7 p-3">
            <fact.icon className="mb-2 h-4 w-4 text-cyan-200" aria-hidden="true" />
            <p className="text-xs text-slate-400">{fact.label}</p>
            <p className="mt-1 text-sm font-medium text-slate-100">{fact.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-4 text-sm leading-6 text-slate-200">
        <section>
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
            <MapPin className="h-4 w-4 text-amber-200" aria-hidden="true" />
            歷史背景
          </h3>
          <p>{capital.summary.history}</p>
        </section>
        <section>
          <h3 className="mb-1 text-sm font-semibold text-white">文化特色</h3>
          <p>{capital.summary.culture}</p>
        </section>
        <section>
          <h3 className="mb-1 text-sm font-semibold text-white">代表景點</h3>
          <p>{capital.summary.landmarks}</p>
        </section>
        <section>
          <h3 className="mb-1 text-sm font-semibold text-white">地理氣候</h3>
          <p>{capital.summary.climate}</p>
        </section>
      </div>
    </motion.aside>
  );
}
