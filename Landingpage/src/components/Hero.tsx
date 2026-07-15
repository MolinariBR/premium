import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, Gauge, MapPin, Store, TrendingUp } from "lucide-react";
import { defaultTransition, fadeUp, motionEase, staggerContainer } from "@/lib/animations";
import { heroSignals, stats } from "@/data/content";

const HERO_IMG =
  "https://static.lumi.new/0a/0a2598e89d695283e77b1befb5770d7f.png";

function parseStatValue(value: string) {
  const numericValue = Number.parseInt(value.replace(/\D/g, ""), 10);
  const suffix = value.replace(/\d/g, "");

  return {
    numericValue: Number.isNaN(numericValue) ? 0 : numericValue,
    suffix,
  };
}

function AnimatedKpi({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const shouldReduceMotion = useReducedMotion();
  const { numericValue, suffix } = parseStatValue(value);
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? value : `0${suffix}`);

  useEffect(() => {
    if (!isInView) return;

    if (shouldReduceMotion) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(0, numericValue, {
      duration: 1.1,
      ease: motionEase,
      onUpdate: (latest) => setDisplayValue(`${Math.round(latest)}${suffix}`),
    });

    return () => controls.stop();
  }, [isInView, numericValue, shouldReduceMotion, suffix, value]);

  return (
    <div ref={ref} className="min-w-0">
      <div className="font-display text-3xl font-extrabold leading-none text-white sm:text-4xl">
        {displayValue}
      </div>
      <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55 sm:text-[11px]">
        {label}
      </div>
    </div>
  );
}

function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [0, 120]);
  const imageScale = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [1, 1] : [1.03, 1.16]);
  const imageOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 0.76, 0.48]);
  const imageBlur = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? ["blur(0px)", "blur(0px)"] : ["blur(0px)", "blur(5px)"]);
  const panelY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [0, -60]);
  const copyY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [0, -24]);

  return (
    <section ref={sectionRef} id="topo" className="relative min-h-[100svh] overflow-hidden">
      <motion.div
        className="absolute inset-0 origin-center"
        style={{ y: imageY, scale: imageScale, opacity: imageOpacity, filter: imageBlur }}
      >
        <img
          src={HERO_IMG}
          alt="Óleo lubrificante premium sendo aplicado em motor"
          className="h-full w-full object-cover object-[62%_50%]"
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#080808]/88 to-[#080808]/22" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/18 to-[#0a0a0a]/78" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_38%,rgba(255,255,255,0.16),transparent_28%)]" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0a0a0a]/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0a0a0a] to-transparent" />


      <div className="relative mx-auto grid min-h-[100svh] max-w-7xl items-center gap-8 px-5 pb-10 pt-28 md:grid-cols-[minmax(0,1.05fr)_minmax(300px,380px)] lg:grid-cols-[minmax(0,1.08fr)_minmax(340px,420px)] lg:px-8">
        <motion.div
          style={{ y: copyY }}
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="max-w-4xl"
        >
          <motion.div
            variants={fadeUp}
            className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-white/[0.07] px-4 py-1.5 text-white/70 backdrop-blur"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Rede automotiva com presença regional
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-display max-w-4xl text-5xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-[5.2rem]"
          >
            A força que move o <span className="text-[#f5c518]">Maranhão</span> e o Pará
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg"
          >
            Lubrificantes, pneus, filtros, aditivos, graxas, ferramentas e serviços técnicos em uma operação construída para atender varejo, oficinas, frotas e revendas.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <motion.a
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              href="#lojas"
              className="group inline-flex h-btn items-center justify-center gap-2 rounded-full bg-[#f5c518] px-7 font-bold text-[#0a0a0a] amber-glow transition-colors hover:bg-[#ffd633]"
            >
              <MapPin className="h-5 w-5" />
              Ver unidades
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.a>
            <motion.a
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              href="#contato"
              className="group inline-flex h-btn items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-7 font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.08]"
            >
              <Store className="h-5 w-5" />
              Quero ser revenda
            </motion.a>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-9 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-6 border-y border-white/[0.08] py-5 sm:grid-cols-4"
          >
            {stats.map((item, index) => (
              <div key={item.label} className="relative">
                {index > 0 && <span className="absolute -left-3 top-1/2 hidden h-10 -translate-y-1/2 bg-white/[0.08] sm:block sm:w-px" />}
                <AnimatedKpi value={item.value} label={item.label} />
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.aside
          style={{ y: panelY }}
          initial={{ opacity: 0, x: 34 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...defaultTransition, delay: 0.28 }}
          className="hidden md:block"
        >
          <div className="relative overflow-hidden rounded-panel border border-white/[0.08] bg-[#0a0a0a]/52 p-4 shadow-2xl backdrop-blur-xl">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <div className="rounded-panel bg-white/[0.06] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">Premium Lub</p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-white">Operação integrada</h2>
                </div>
                <div className="grid h-11 w-11 place-items-center rounded-card bg-white text-[#0a0a0a]">
                  <TrendingUp className="h-6 w-6" />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/60">
                Venda, distribuição, atendimento técnico e relacionamento com parceiros em uma rede só.
              </p>
            </div>

            <div className="mt-4 grid gap-2.5">
              {heroSignals.map((signal) => {
                const Icon = signal.icon;
                return (
                  <div key={signal.label} className="flex items-center gap-3 rounded-card border border-white/[0.07] bg-white/[0.035] p-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-icon bg-white/[0.06] text-white/82">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block font-semibold text-white">{signal.label}</span>
                      <span className="text-sm text-white/55">{signal.value}</span>
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid grid-cols-[auto_1fr] items-center gap-3 rounded-card bg-white/[0.035] p-3 text-white/65">
              <span className="grid h-10 w-10 place-items-center rounded-icon bg-white/[0.08] text-white">
                <Gauge className="h-5 w-5" />
              </span>
              <span className="text-sm leading-snug">Estrutura física, catálogo e serviço para a rotina automotiva regional.</span>
            </div>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}

export default Hero;
