"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Button, { Arrow } from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { useLang } from "@/components/i18n/LangProvider";
import { sorbets } from "@/lib/site";
import { lp, type T } from "@/lib/i18n";

const AUTOPLAY_MS = 7000;

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

// Banners provisórios: serão trocados pelas fotografias reais (floresta, palmeiras e cachos de açaí; linha sorvete)
type Slide = {
  key: string;
  line: T;
  title: T;
  text: T;
  cta: { label: T; href: string };
  /** Só o primeiro banner leva a logomarca; os demais destacam o título */
  logo?: boolean;
  secondary?: { label: T; href: string };
};

const slides: Slide[] = [
  {
    key: "acai",
    logo: true,
    line: { pt: "Linha Açaí", en: "Açaí line" },
    title: { pt: "Polpa de açaí 8%, 12% e 14%", en: "Açaí pulp 8%, 12% and 14%" },
    text: {
      pt: "Produzida no Pará, perto da origem do fruto, para distribuidores, açaiterias, indústrias e food service.",
      en: "Made in Pará, close to where the fruit grows, for distributors, açaí shops, industries and food service.",
    },
    cta: { label: { pt: "Conheça a Linha Açaí", en: "Explore the Açaí line" }, href: "/produtos/acai" },
  },
  {
    key: "sorvete",
    line: { pt: "Linha Sorvete", en: "Sorbet line" },
    title: { pt: "Sorbet em 5 sabores, potes de 5 litros", en: "Sorbet in 5 flavors, 5-liter tubs" },
    text: {
      pt: "Frutas selecionadas e alta concentração de polpa. Sem glúten, sem leite, sem corantes e sem aromatizantes.",
      en: "Selected fruits and a high pulp concentration. Gluten-free, dairy-free, no colorings and no flavorings.",
    },
    cta: { label: { pt: "Conheça a Linha Sorvete", en: "Explore the Sorbet line" }, href: "/produtos/sorvete" },
  },
  {
    key: "b2b",
    line: { pt: "Para empresas", en: "For businesses" },
    title: { pt: "Açaí direto da indústria para o seu negócio", en: "Açaí straight from the factory to your business" },
    text: {
      pt: "Vendemos somente no atacado, para distribuidores, açaiterias, indústrias e food service. Solicite uma cotação e fale com a equipe comercial.",
      en: "We sell wholesale only, to distributors, açaí shops, industries and food service. Request a quote and talk to our sales team.",
    },
    cta: { label: { pt: "Quero Comprar", en: "Buy wholesale" }, href: "/contato" },
    secondary: { label: { pt: "Contatos comerciais", en: "Sales contacts" }, href: "/onde-nos-encontrar" },
  },
];

function Background({ k }: { k: string }) {
  if (k === "b2b") {
    // Mesma foto do CTA final da home (embalagens no cesto)
    return <Image src="/empresa/cta-embalagens-acai.webp" alt="" fill sizes="100vw" className="object-cover object-[50%_60%]" />;
  }
  if (k === "acai") {
    return (
      <Image
        src="/empresa/origem-acaizal.png"
        alt=""
        fill
        preload
        sizes="100vw"
        className="object-cover object-[50%_35%]"
      />
    );
  }
  // Linha Sorvete: fundo nas cores da linha com os potes ao lado
  return (
    <div className="absolute inset-0 bg-[#6d1650] lg:bg-[radial-gradient(120%_90%_at_85%_20%,#c8175d_0%,#6d1650_45%,#22011a_100%)]">
      {/* Celular: fundo liso e potes centralizados no alto, o do meio mais alto · Desktop: ao lado do texto */}
      <div className="absolute inset-x-0 top-[88px] flex items-start justify-center gap-3 lg:inset-x-auto lg:inset-y-0 lg:right-[4%] lg:top-0 lg:w-[46%] lg:items-center lg:justify-end lg:gap-4 lg:pt-24">
        {sorbets.slice(0, 3).map((s, i) => (
          <div
            key={s.slug}
            className={`relative aspect-[3/4] w-[min(29vw,17svh)] shrink-0 overflow-hidden rounded-2xl shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] lg:w-[31%] lg:shrink lg:rounded-[1.5rem] ${
              i === 1 ? "lg:-translate-y-8" : "translate-y-6"
            }`}
          >
            <Image src={s.src} alt="" fill sizes="(min-width: 1024px) 16vw, 29vw" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomeHero() {
  const lang = useLang();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;
  const go = (i: number) => setActive((i + count) % count);

  const running = !paused && !hovering && !reduced;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [active, running, count]);

  const en = lang === "en";

  return (
    <section
      aria-roledescription={en ? "carousel" : "carrossel"}
      aria-label={en ? "Product lines" : "Linhas de produto"}
      className="relative h-[100svh] max-h-[960px] min-h-[840px] lg:min-h-[640px] overflow-hidden bg-acai-ink text-white"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
      }}
    >
      {slides.map((s, i) => (
        <div
          key={s.key}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-[opacity,transform] duration-[1400ms] ease-[var(--ease-expo)] ${
            i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
          }`}
        >
          <Background k={s.key} />
          {/* Véu escuro para leitura do texto; no banner de sorvete do celular o fundo fica liso, sem degradê */}
          <div
            className={`absolute inset-0 bg-[linear-gradient(90deg,rgba(34,1,26,0.78)_0%,rgba(34,1,26,0.45)_45%,rgba(34,1,26,0)_75%),linear-gradient(0deg,rgba(34,1,26,0.7)_0%,rgba(34,1,26,0)_45%)] ${
              s.key === "sorvete" ? "hidden lg:block" : ""
            }`}
          />
        </div>
      ))}

      <div className="gutter relative flex h-full flex-col justify-end pb-10 pt-28 md:pb-14">
        <div className="grid" aria-live={running ? "off" : "polite"}>
          {slides.map((s, i) => (
            <div
              key={s.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}: ${s.line[lang]}`}
              aria-hidden={i !== active}
              inert={i !== active}
              className={`col-start-1 row-start-1 self-end transition-[opacity,transform] duration-700 ease-[var(--ease-expo)] ${
                i === active ? "translate-y-0 opacity-100 delay-300" : "pointer-events-none translate-y-4 opacity-0"
              }`}
            >
              {/* Selo de posicionamento */}
              <p className="mb-7 inline-flex w-fit items-center gap-2.5 rounded-full bg-white px-4 py-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-acai shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] md:text-[0.8rem]">
                <span className="size-2 rounded-full bg-folha" aria-hidden="true" />
                {en ? "Manufacturer" : "Indústria"}
                <span className="h-3.5 w-px bg-acai/25" aria-hidden="true" />
                {en ? "Wholesale only (B2B)" : "Venda exclusiva B2B"}
              </p>
              {s.logo && (
                // Logomarca em destaque, acima da frase (só no primeiro banner)
                <h1 className="mb-8 md:mb-10">
                  <Logo className="w-[min(86vw,760px)] lg:w-[608px] text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.35)]" />
                  <span className="mt-4 block font-display text-[clamp(1.05rem,1.6vw,1.5rem)] font-light tracking-[-0.005em] text-white/85">
                    {en ? "The real açaí from the Amazon." : "O verdadeiro açaí da Amazônia."}
                  </span>
                </h1>
              )}
              <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                <div className={s.logo ? "lg:col-span-6" : "lg:col-span-8"}>
                  <p className="eyebrow flex items-center gap-3 text-folha">
                    <span className="h-px w-8 bg-current" />
                    {s.line[lang]}
                  </p>
                  {s.logo ? (
                    <p className="mt-3 font-display text-[clamp(1.4rem,2.3vw,2.2rem)] font-semibold leading-[1.08] tracking-[-0.015em]">
                      {s.title[lang]}
                    </p>
                  ) : (
                    <p className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,5.6vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.035em] drop-shadow-[0_10px_40px_rgba(0,0,0,0.3)]">
                      {s.title[lang]}
                    </p>
                  )}
                  <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-white/80 md:text-[1.05rem]">{s.text[lang]}</p>
                </div>
                <div className={`flex flex-wrap gap-3 lg:justify-end ${s.logo ? "lg:col-span-6" : "lg:col-span-4"}`}>
                  <Button href={lp(lang, s.cta.href)} variant="folha">
                    {s.cta.label[lang]}
                  </Button>
                  {s.secondary ? (
                    <Button href={lp(lang, s.secondary.href)} variant="outline-light">
                      {s.secondary.label[lang]}
                    </Button>
                  ) : (
                    <Button href={lp(lang, "/contato")} variant="outline-light">
                      {en ? "Buy wholesale" : "Quero Comprar"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-9 flex items-center justify-between gap-6 border-t border-white/20 pt-5">
          <ol className="flex items-center gap-4">
            {slides.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={s.line[lang]}
                  aria-current={i === active ? "true" : undefined}
                  className={`flex items-center gap-3 py-2 text-sm font-semibold transition-colors ${
                    i === active ? "text-white" : "text-white/50 hover:text-white/80"
                  }`}
                >
                  <span className="relative h-0.5 w-10 overflow-hidden rounded-full bg-white/25 md:w-16">
                    <span
                      key={`${active}-${running}`}
                      className="absolute inset-0 origin-left bg-folha"
                      style={{
                        transform: i === active && !running ? "scaleX(1)" : "scaleX(0)",
                        animation: i === active && running ? `hero-progress ${AUTOPLAY_MS}ms linear forwards` : undefined,
                      }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label={en ? "Previous slide" : "Slide anterior"}
              className="grid size-10 place-items-center rounded-full border border-white/30 transition-colors duration-500 hover:border-white hover:bg-white hover:text-acai"
            >
              <Arrow className="size-4 rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label={en ? "Next slide" : "Próximo slide"}
              className="grid size-10 place-items-center rounded-full border border-white/30 transition-colors duration-500 hover:border-white hover:bg-white hover:text-acai"
            >
              <Arrow className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? (en ? "Resume autoplay" : "Retomar troca automática") : en ? "Pause autoplay" : "Pausar troca automática"}
              aria-pressed={paused}
              className="grid size-10 place-items-center rounded-full text-white/70 transition-colors hover:text-white"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5" fill="currentColor">
                {paused ? <path d="M7 4.5v15l12.5-7.5z" /> : <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" />}
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
