import { motion, useReducedMotion } from "framer-motion";
import { marcas } from "@/data/content";
import { fadeUp, staggerContainer } from "@/lib/animations";

const partnersViewport = { once: true, amount: 0.25 };

function Partners() {
  const shouldReduceMotion = useReducedMotion();
  const marquee = [...marcas, ...marcas];

  return (
    <section
      id="parceiros"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#0a0a0a]"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-20 lg:px-8 lg:py-28">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={partnersViewport}
          className="grid items-end gap-8 lg:grid-cols-[0.95fr_1.05fr]"
        >
          <div>
            <motion.span variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.22em] text-white/55">
              Marcas parceiras
            </motion.span>
            <motion.h2 variants={fadeUp} className="mt-4 max-w-2xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Parceiros que fortalecem o padrão Premium Lub.
            </motion.h2>
          </div>
          <motion.p variants={fadeUp} className="max-w-xl text-base leading-relaxed text-white/62 sm:text-lg">
            Trabalhamos com fabricantes e marcas reconhecidas para entregar confiança, disponibilidade e desempenho em diferentes categorias automotivas.
          </motion.p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={partnersViewport}
          className="relative mt-12 overflow-hidden rounded-panel bg-[#151517] shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_28px_80px_rgba(0,0,0,0.22)]"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-28 bg-gradient-to-r from-[#151517] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-28 bg-gradient-to-l from-[#151517] to-transparent" />

          <motion.div
            className="flex w-max"
            animate={shouldReduceMotion ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 30, ease: "linear", repeat: Infinity }}
          >
            {marquee.map((brand, index) => (
              <div
                key={`${brand.name}-${index}`}
                className="group flex h-32 w-64 shrink-0 items-center justify-center px-8"
                style={{ "--brand": brand.color } as React.CSSProperties}
              >
                <span className="rounded-card px-4 py-2 font-display text-3xl font-extrabold uppercase text-white/55 ring-1 ring-transparent transition-all duration-300 group-hover:bg-[var(--brand)]/10 group-hover:text-white group-hover:ring-[var(--brand)]/40 group-hover:shadow-[0_0_24px_-6px_var(--brand)]">
                  {brand.name}
                </span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={partnersViewport}
          className="mt-5 grid gap-3 sm:grid-cols-3"
        >
          {marcas.slice(0, 3).map((brand) => (
            <motion.div
              key={brand.name}
              variants={fadeUp}
              className="rounded-card bg-white/[0.035] px-5 py-4 text-sm text-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)]"
            >
              <span className="font-semibold text-white">{brand.name}</span>
              <span className="ml-2">em catálogo Premium Lub</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default Partners;
