import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin, MessageCircleMore, Phone, Store } from "lucide-react";
import { lojas } from "@/data/content";
import { fadeUp, quickTransition, staggerContainer } from "@/lib/animations";
import StoreMap from "@/components/StoreMap";

const storesViewport = { once: true, amount: 0.25 };

function Stores() {
  const [active, setActive] = useState(0);
  const [mapInView, setMapInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const selected = lojas[active] ?? lojas[0];
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMapInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px", threshold: 0 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="lojas" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#0a0a0a] py-20 lg:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={storesViewport}
          className="max-w-3xl"
        >
          <motion.span variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.22em] text-white/55">
            Rede regional
          </motion.span>
        </motion.div>

        <div className="mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <motion.div
            className="flex w-max whitespace-nowrap"
            animate={shouldReduceMotion ? undefined : { x: ["0%", "-50%"] }}
            transition={shouldReduceMotion ? undefined : { duration: 18, ease: "linear", repeat: Infinity }}
          >
            {[0, 1].map((dup) => (
              <span
                key={dup}
                aria-hidden={dup === 1}
                className="px-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl"
              >
                10 unidades conectadas ao mercado automotivo do Maranhão e Pará.
              </span>
            ))}
          </motion.div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[0.42fr_0.58fr]">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={storesViewport}
            className="flex max-h-[28rem] min-h-[22rem] flex-col rounded-panel bg-[#111113] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_28px_80px_rgba(0,0,0,0.22)] lg:max-h-[42rem]"
          >
            <div className="grid gap-2 overflow-y-auto p-1">
              {lojas.map((loja, index) => {
                const isActive = active === index;

                return (
                  <motion.button
                    key={loja.cnpj}
                    variants={fadeUp}
                    type="button"
                    onClick={() => setActive(index)}
                    className={`group relative flex min-h-16 w-full items-center gap-3 rounded-card px-4 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111113] ${
                      isActive ? "bg-white/[0.075]" : "hover:bg-white/[0.04]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="store-active-indicator"
                        className="absolute bottom-3 left-0 top-3 w-1 rounded-full bg-[#f5c518]"
                      />
                    )}
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-icon transition-colors ${isActive ? "bg-white text-[#0a0a0a]" : "bg-white/[0.06] text-white/58 group-hover:text-white"}`}>
                      <Store className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-sm font-bold text-white">{loja.nomeFantasia}</span>
                      <span className="mt-0.5 block text-xs text-white/55">
                        {loja.cidade} - {loja.estado} · {loja.tipo}
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={storesViewport}
            className="relative min-h-[22rem] overflow-hidden rounded-panel bg-[#111113] shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_28px_80px_rgba(0,0,0,0.22)] lg:min-h-[42rem]"
          >
            {mapInView ? <StoreMap activeIndex={active} onSelect={setActive} /> : <MapPlaceholder />}

            <AnimatePresence mode="wait">
              <motion.div
                key={selected.cnpj}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={quickTransition}
                className="pointer-events-none absolute bottom-5 left-5 right-5 z-[500] rounded-card bg-[#0a0a0a]/82 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-icon bg-white text-[#0a0a0a]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-display text-base font-bold text-white">{selected.nomeFantasia}</div>
                    <div className="text-xs text-white/48">
                      {selected.cidade} - {selected.estado} · {selected.tipo}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`tel:${selected.telefone.replace(/\D/g, "")}`}
                    className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-white/[0.06] px-3 text-xs font-semibold text-white transition-colors hover:bg-white/[0.09]"
                  >
                    <Phone className="h-4 w-4 text-white/62" />
                    {selected.telefone}
                  </a>
                  <a
                    href={`https://wa.me/${selected.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#0f1110] px-3 text-xs font-bold text-white transition-colors hover:bg-white/[0.06]"
                  >
                    <MessageCircleMore className="h-4 w-4 text-[#25D366]" />
                    WhatsApp
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function MapPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="grid h-full min-h-[22rem] w-full place-items-center bg-[#111113] lg:min-h-[42rem]"
    >
      <span className="grid h-12 w-12 place-items-center rounded-full bg-white/[0.05] text-white/40">
        <MapPin className="h-5 w-5" />
      </span>
    </div>
  );
}

export default Stores;
