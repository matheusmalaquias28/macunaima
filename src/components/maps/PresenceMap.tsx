"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { brazilStates, brazilViewBox, worldDots, worldOrigin, worldRoutes } from "@/components/maps/mapData";
import styles from "./PresenceMap.module.css";

const routeCountries: Record<string, { flag: string; pt: string; en: string }> = {
  US: { flag: "us", pt: "Estados Unidos", en: "United States" },
  CA: { flag: "ca", pt: "Canadá", en: "Canada" },
  IS: { flag: "is", pt: "Islândia", en: "Iceland" },
  GB: { flag: "gb-eng", pt: "Inglaterra", en: "England" },
  AU: { flag: "au", pt: "Austrália", en: "Australia" },
  CN: { flag: "cn", pt: "China", en: "China" },
  JP: { flag: "jp", pt: "Japão", en: "Japan" },
};

// Centro aproximado de cada estado no mapa do Brasil (unidades do viewBox)
const stateCenters: Record<string, [number, number]> = {
  Acre: [58, 224], Alagoas: [583, 233], "Amapá": [339, 57], Amazonas: [139, 141], Bahia: [500, 293],
  "Ceará": [541, 165], "Distrito Federal": [409, 330], "Espírito Santo": [519, 392], "Goiás": [374, 344],
  "Maranhão": [448, 171], "Mato Grosso": [282, 281], "Mato Grosso do Sul": [304, 410], "Minas Gerais": [446, 376],
  "Paraná": [354, 477], "Paraíba": [581, 193], "Pará": [335, 139], Pernambuco: [552, 213], "Piauí": [481, 189],
  "Rio Grande do Norte": [578, 174], "Rio Grande do Sul": [318, 579], "Rio de Janeiro": [486, 433],
  "Rondônia": [167, 251], Roraima: [190, 52], "Santa Catarina": [358, 529], Sergipe: [573, 247],
  "São Paulo": [396, 442], Tocantins: [402, 226],
};

// 22 estados com presença (o Pará já leva o marcador de origem). Os 5 abaixo ficam sem o ícone: ajuste aqui se mudar
const absentStates = new Set(["Acre", "Roraima", "Amapá", "Rondônia", "Sergipe"]);
const ICON_SIZE = 15;
const markPath = "M287.75,1331.72c105.91-210.23,335.14-331.37,494.78-388.62,182.31-65.39,406.5-80.67,406.5-80.67-224.03-66.25-441.42-76.79-667.19,18.42v-179.67l-401.22-11.58c490.43-202.45,931.23,21.48,1085.64,96.96-184.95-173.68-363.21-276.21-684.42-279.36v-174.73h347.42c57.05,36.76,128.65,102.22,182.7,152.17,84.66,78.22,138.17,178.73,206.02,276.6-32.99-287.26-209.84-428.77-209.84-428.77h396.49l-5.91,1273.48-130.86-575.2v668.27h-786.02s0-523.48,0-523.48c-98.36,41.45-150.78,88.99-234.09,156.19ZM919.13,1451.76c33.71-92.93,56.99-229.48,181.14-382.6,90.78-111.97,160.04-155.95,160.04-155.95-185.26,1.61-288.14,110.55-330.7,222.52-37.79,99.43-39.14,208.88-10.48,316.02Z";

/** Mapa enxuto e centralizado: Brasil (22 estados) ou mundo (4 continentes) */
export default function PresenceMap() {
  const lang = useLang();
  const en = lang === "en";
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [view, setView] = useState<"brazil" | "world">("brazil");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const tabs = [
    { key: "brazil" as const, n: "22", label: en ? "Brazilian states" : "estados brasileiros" },
    { key: "world" as const, n: "4", label: en ? "continents" : "continentes" },
  ];

  return (
    <div ref={root} className={styles.atlas} data-running={inView}>
      {/* Números como seletor do mapa */}
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={en ? "Choose a map" : "Escolha um mapa"}>
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={view === t.key}
            aria-controls={`${id}-${t.key}`}
            onClick={() => setView(t.key)}
            className={`flex items-baseline gap-3 rounded-full border px-6 py-3 transition-colors duration-300 ${
              view === t.key ? "border-acai bg-acai text-white" : "border-acai/20 bg-white text-acai-ink hover:border-acai"
            }`}
          >
            <span className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-none tracking-[-0.03em]">{t.n}</span>
            <span className="text-[0.95rem] font-semibold">{t.label}</span>
          </button>
        ))}
      </div>

      <div id={`${id}-brazil`} hidden={view !== "brazil"} className="mx-auto mt-8 max-w-[440px]">
        <svg viewBox={brazilViewBox} role="img" aria-label={en ? "Map of Brazil with Pará, our origin, highlighted" : "Mapa do Brasil com o Pará, nossa origem, em destaque"} className={styles.brazilMap}>
          <g className={styles.states}>
            {brazilStates.map((state) => (
              <path key={state.name} d={state.d} data-origin={state.name === "Pará"}>
                <title>{state.name}</title>
              </path>
            ))}
          </g>
          <defs>
            <symbol id={`${id}-mark`} viewBox="30 262 1507 1507">
              <path d={markPath} />
            </symbol>
          </defs>
          <g className={styles.marks} aria-hidden="true">
            {brazilStates
              .filter((state) => state.name !== "Pará" && !absentStates.has(state.name) && stateCenters[state.name])
              .map((state) => {
                const [x, y] = stateCenters[state.name];
                return <use key={state.name} href={`#${id}-mark`} x={x - ICON_SIZE / 2} y={y - ICON_SIZE / 2} width={ICON_SIZE} height={ICON_SIZE} />;
              })}
          </g>
          <g transform="translate(365 155)" aria-hidden="true">
            <circle className={styles.ring} r="12" />
            <circle r="8" fill="#fff" stroke="var(--color-acai)" strokeWidth="3" />
          </g>
        </svg>
      </div>

      <div id={`${id}-world`} hidden={view !== "world"} className="mx-auto mt-8 max-w-[980px]">
        <svg viewBox="-20 -45 1240 640" role="img" aria-label={en ? "Export routes from Pará to the United States, Canada, Iceland, England, Australia, China and Japan" : "Rotas de exportação do Pará para Estados Unidos, Canadá, Islândia, Inglaterra, Austrália, China e Japão"} className={styles.worldMap}>
          <path className={styles.dots} d={worldDots} />
          {worldRoutes.map((route, index) => (
            <g key={route.code} style={{ "--delay": `${index * -0.6}s` } as CSSProperties}>
              <path className={styles.arc} d={route.arc} />
              <path className={styles.traveler} pathLength="1" d={route.arc} />
              <circle cx={route.x} cy={route.y} r="5" fill="var(--color-acai)" />
              <svg x={route.x + (route.end ? -82 : 20)} y={route.y + (route.ty > 0 ? 12 : -52)} width="64" height="44" viewBox="0 0 64 44" className={styles.flag} overflow="visible">
                <title>{routeCountries[route.code][lang]}</title>
                <rect x="-2" y="-2" width="68" height="48" rx="4" fill="#fff" />
                <image href={`/flags/${routeCountries[route.code].flag}.svg`} width="64" height="44" preserveAspectRatio="xMidYMid meet" />
              </svg>
            </g>
          ))}
          <g transform={`translate(${worldOrigin.x} ${worldOrigin.y})`}>
            <circle className={styles.ring} r="14" />
            <circle r="9" fill="var(--color-acai)" stroke="#fff" strokeWidth="3" />
          </g>
        </svg>
      </div>
    </div>
  );
}
