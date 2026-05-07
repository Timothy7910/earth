"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Globe2, RotateCcw, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { CapitalScene } from "@/components/capital-scene";
import { CapitalInfoCard } from "@/components/capital-info-card";
import { capitals, continents, type Capital, type Continent } from "@/data/capitals";

export function CapitalsExplorer() {
  const [activeContinent, setActiveContinent] = useState<"全部" | Continent>("全部");
  const [query, setQuery] = useState("");
  const [selectedCapital, setSelectedCapital] = useState<Capital | null>(null);
  const [focusedCapitalId, setFocusedCapitalId] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredCapitals = useMemo(() => {
    return capitals.filter((capital) => {
      const continentMatches = activeContinent === "全部" || capital.continent === activeContinent;
      const queryMatches =
        !normalizedQuery ||
        `${capital.country} ${capital.capital} ${capital.officialLanguage} ${capital.continent}`
          .toLowerCase()
          .includes(normalizedQuery);
      return continentMatches && queryMatches;
    });
  }, [activeContinent, normalizedQuery]);

  const filteredIds = useMemo(() => new Set(filteredCapitals.map((capital) => capital.id)), [filteredCapitals]);

  function selectCapital(capital: Capital) {
    setSelectedCapital(capital);
    setFocusedCapitalId(capital.id);
  }

  function handleQueryChange(value: string) {
    setQuery(value);

    const queryText = value.trim().toLowerCase();
    if (!queryText) return;

    const exactMatch = capitals.find((capital) => {
      const country = capital.country.toLowerCase();
      const city = capital.capital.toLowerCase();

      return country === queryText || city === queryText || country.includes(queryText) || city.includes(queryText);
    });

    if (exactMatch) {
      selectCapital(exactMatch);
    }
  }

  function resetFocus() {
    setSelectedCapital(null);
    setFocusedCapitalId(null);
  }

  return (
    <main className="relative h-dvh min-h-[640px] w-full overflow-hidden bg-slate-950 text-white">
      <CapitalScene
        capitals={capitals}
        filteredIds={filteredIds}
        focusedCapitalId={focusedCapitalId}
        onSelectCapital={selectCapital}
        onResetFocus={resetFocus}
      />

      <section className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
        <header className="flex items-start justify-between gap-4">
          <div className="pointer-events-auto max-w-[680px]">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-slate-950/55 px-3 py-2 text-xs font-medium text-cyan-100 shadow-2xl backdrop-blur-xl">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              Interactive capitals atlas
            </div>
            <h1 className="text-balance text-3xl font-semibold tracking-normal text-white sm:text-5xl">
              世界首都 3D 互動視覺化
            </h1>
          </div>

          <div className="pointer-events-auto hidden min-w-[180px] rounded-lg border border-white/15 bg-slate-950/55 p-4 shadow-2xl backdrop-blur-xl sm:block">
            <p className="text-xs text-slate-300">目前篩選首都</p>
            <p className="mt-1 font-mono text-3xl font-semibold text-white">
              {filteredCapitals.length}
              <span className="ml-2 text-sm font-normal text-slate-400">/ {capitals.length}</span>
            </p>
          </div>
        </header>

        <div className="pointer-events-none flex flex-1 items-center justify-end py-6">
          <AnimatePresence>
            {selectedCapital ? (
              <CapitalInfoCard capital={selectedCapital} onClose={resetFocus} />
            ) : null}
          </AnimatePresence>
        </div>

        <footer className="pointer-events-auto mx-auto w-full max-w-5xl rounded-lg border border-white/15 bg-slate-950/65 p-3 shadow-2xl backdrop-blur-2xl">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid grid-cols-3 gap-2 sm:flex">
              {continents.map((continent) => (
                <button
                  key={continent}
                  type="button"
                  onClick={() => setActiveContinent(continent)}
                  className={`min-h-11 rounded-md px-3 text-sm font-medium transition ${
                    activeContinent === continent
                      ? "bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-300/20"
                      : "bg-white/8 text-slate-200 hover:bg-white/14"
                  }`}
                  aria-pressed={activeContinent === continent}
                >
                  {continent}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="relative block min-w-0 sm:w-72">
                <span className="sr-only">搜尋首都或國家</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => handleQueryChange(event.target.value)}
                  placeholder="搜尋首都、國家或語言"
                  className="h-11 w-full rounded-md border border-white/15 bg-white/8 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-200 focus:bg-white/12 focus:ring-2 focus:ring-cyan-300/20"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-slate-300 transition hover:bg-white/10"
                    aria-label="清除搜尋"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </label>

              <button
                type="button"
                onClick={resetFocus}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/15 bg-white/8 px-3 text-sm font-medium text-slate-100 transition hover:bg-white/14"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                重置視角
              </button>
            </div>
          </div>

          <motion.div layout className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-400">
            <span>拖曳旋轉地球，滾輪縮放，點擊首都聚焦。</span>
            <span className="font-mono sm:hidden">
              {filteredCapitals.length}/{capitals.length}
            </span>
          </motion.div>
        </footer>
      </section>
    </main>
  );
}
