import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronRight, Gauge } from "lucide-react";
import { servicos } from "@/data/content";
import { fadeUp, quickTransition, staggerContainer } from "@/lib/animations";

const servicesViewport = { once: true, amount: 0.25 };

function Services() {
  const [active, setActive] = useState<number>(0);
  const selected = servicos[active] ?? servicos[0];

  return (
    <section id="servicos" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#0b0b0c]">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-20 lg:px-8 lg:py-28">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={servicesViewport}
          className="grid items-start gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14"
        >
          <div>
            <motion.span variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.22em] text-white/42">
              Serviços especializados
            </motion.span>
            <motion.h2 variants={fadeUp} className="mt-4 max-w-2xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Da manutenção preventiva ao diagnóstico técnico.
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-base leading-relaxed text-white/62 sm:text-lg">
              A estrutura Premium Lub também cuida da rotina de manutenção, com equipe técnica, produtos adequados e orientação para preservar desempenho.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 rounded-2xl bg-white/[0.04] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/[0.08] text-white/82">
                  <Gauge className="h-6 w-6" />
                </span>
                <div>
                  <div className="font-display text-xl font-extrabold text-white">Atendimento técnico consultivo</div>
                  <div className="mt-1 text-sm text-white/50">Serviço, produto e orientação no mesmo ecossistema.</div>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            variants={fadeUp}
            className="grid gap-4 rounded-[1.75rem] bg-[#111113] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_28px_80px_rgba(0,0,0,0.22)] lg:grid-cols-[0.92fr_1.08fr]"
          >
            <div className="grid gap-2" role="tablist" aria-label="Categorias de serviços">
              {servicos.map((service, index) => {
                const isActive = active === index;

                return (
                  <button
                    key={service.categoria}
                    id={`service-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="service-panel"
                    onClick={() => setActive(index)}
                    className={`group relative flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl px-4 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111113] ${
                      isActive ? "bg-white/[0.075] text-white" : "text-white/58 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="service-active-indicator"
                        className="absolute bottom-3 left-0 top-3 w-1 rounded-full bg-[#f5c518]"
                      />
                    )}
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors ${isActive ? "bg-white text-[#0a0a0a]" : "bg-white/[0.06] text-white/58 group-hover:text-white"}`}>
                        <service.icon className="h-5 w-5" />
                      </span>
                      <span className="truncate font-display text-base font-bold">{service.categoria}</span>
                    </span>
                    <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isActive ? "translate-x-0.5 text-[#f5c518]" : "text-white/28 group-hover:text-white/55"}`} />
                  </button>
                );
              })}
            </div>

            <div className="min-h-[22rem] rounded-[1.35rem] bg-[#151517] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]">
              <AnimatePresence mode="wait">
                <motion.div
                  id="service-panel"
                  role="tabpanel"
                  aria-labelledby={`service-tab-${active}`}
                  key={selected.categoria}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={quickTransition}
                  className="flex h-full flex-col"
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/38">Serviço ativo</span>
                  <h3 className="mt-3 font-display text-3xl font-extrabold text-white">{selected.categoria}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/58">
                    Atendimento pensado para reduzir risco, preservar componentes e manter veículos prontos para a rotina.
                  </p>

                  <div className="mt-7 grid gap-4">
                    {selected.itens.map((item) => (
                      <div key={item} className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-white/46" />
                        <span className="text-sm leading-relaxed text-white/74">{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto pt-8">
                    <div className="h-px w-full bg-white/[0.07]" />
                    <p className="mt-4 text-xs uppercase tracking-[0.18em] text-white/34">
                      Serviço, produto e orientação integrados
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default Services;
