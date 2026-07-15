import { motion } from "framer-motion";
import { operationPillars, stats } from "@/data/content";
import { defaultTransition, cardHover, fadeUp, staggerContainer } from "@/lib/animations";

const scaleViewport = { once: true, amount: 0.3 };

function ScaleSection() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#0b0b0c]">
      <div className="pointer-events-none absolute right-0 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-white/[0.035] blur-3xl" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-20 lg:px-8 lg:py-28">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={scaleViewport}
          className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16"
        >
          <div>
            <motion.span variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.22em] text-white/55">
              Escala operacional
            </motion.span>
            <motion.h2 variants={fadeUp} className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
              Presença, estoque e confiança em uma operação regional.
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-base leading-relaxed text-white/62 sm:text-lg">
              A Premium Lub combina rede física, portfólio amplo e atendimento consultivo para entregar solução completa ao mercado automotivo.
            </motion.p>
          </div>

          <motion.div variants={staggerContainer} className="grid auto-rows-fr gap-3 sm:grid-cols-2">
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                className="rounded-card bg-white/[0.045] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] lg:p-6"
              >
                <div className="font-display text-4xl font-extrabold leading-none text-white">{stat.value}</div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/45">{stat.label}</div>
                <p className="mt-3 text-sm leading-relaxed text-white/56">{stat.detail}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={scaleViewport}
          className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          {operationPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                variants={fadeUp}
                whileHover={cardHover}
                className="rounded-card bg-[#151517] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_18px_50px_rgba(0,0,0,0.18)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-icon bg-white/[0.06] text-white/78">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs font-bold text-white/52">
                    {pillar.metric}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">{pillar.title}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/56">{pillar.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={scaleViewport}
          transition={{ ...defaultTransition, delay: 0.08 }}
          className="mt-8 flex flex-col justify-between gap-3 rounded-card bg-white/[0.035] px-5 py-4 text-sm text-white/58 sm:flex-row sm:items-center"
        >
          <span>Todas as frentes operam conectadas: unidade, estoque, produto e atendimento.</span>
          <a href="#lojas" className="font-semibold text-white transition-colors hover:text-[#f5c518]">
            Ver unidades
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default ScaleSection;
