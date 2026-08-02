import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Eye, Target } from "lucide-react";
import { valores } from "@/data/content";
import { defaultTransition, fadeLeft, fadeUp, staggerContainer } from "@/lib/animations";

const ABOUT_IMG = "/assets/About/about.webp";

const aboutViewport = { once: true, amount: 0.28 };

function About() {
  const shouldReduceMotion = useReducedMotion();
  const [carouselIndex, setCarouselIndex] = useState(0);
  const valoresPerView = 3;
  const valorPages = Math.ceil(valores.length / valoresPerView);

  useEffect(() => {
    if (shouldReduceMotion || valorPages <= 1) return;
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % valorPages);
    }, 3500);
    return () => clearInterval(interval);
  }, [shouldReduceMotion, valorPages]);

  return (
    <section id="sobre" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#0a0a0a]">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-20 lg:px-8 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            whileInView="visible"
            viewport={aboutViewport}
          >
            <div className="relative overflow-hidden rounded-panel bg-white/[0.035] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_28px_80px_rgba(0,0,0,0.24)]">
              <img
                src={ABOUT_IMG}
                alt="Equipe Premium Lub realizando serviço automotivo"
                width={2560}
                height={1440}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/88 via-[#0a0a0a]/18 to-transparent" />

              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={aboutViewport}
                transition={{ ...defaultTransition, delay: 0.12 }}
                className="absolute bottom-5 left-5 max-w-[18rem] rounded-card bg-[#111113]/86 p-5 shadow-2xl shadow-black/35 backdrop-blur-xl"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <div className="font-display text-5xl font-extrabold leading-none text-white">18+</div>
                    <div className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-white/55">
                      anos de história
                    </div>
                  </div>
                  <div className="grid h-11 w-11 place-items-center rounded-icon bg-white/[0.08]">
                    <img
                      src="/assets/Icone/icone.webp"
                      alt="Premium Lub"
                      width={1024}
                      height={1024}
                      className="h-9 w-9 object-contain brightness-0 invert"
                    />
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-white/58">
                  Presença construída perto do cliente, com unidades, atendimento e portfólio para diferentes rotinas automotivas.
                </p>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={aboutViewport}
              transition={defaultTransition}
              className="mt-8"
            >
              <div className="relative overflow-hidden">
                <motion.div
                  className="flex"
                  animate={{ x: shouldReduceMotion ? 0 : `-${carouselIndex * 100}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  {Array.from({ length: valorPages }).map((_, page) => (
                    <div key={page} className="grid w-full shrink-0 gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                      {valores
                        .slice(page * valoresPerView, page * valoresPerView + valoresPerView)
                        .map((value) => (
                          <div
                            key={value}
                            className="flex min-h-12 items-center gap-3 rounded-card bg-white/[0.035] px-4 py-3 text-base text-white/72 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)]"
                          >
                            <Check className="h-4 w-4 shrink-0 text-white/55" />
                            <span>{value}</span>
                          </div>
                        ))}
                    </div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={aboutViewport}
          >
            <motion.span variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.22em] text-white/42">
              Quem somos
            </motion.span>
            <motion.h2 variants={fadeUp} className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Uma operação automotiva regional, construída com consistência e presença.
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-5 max-w-3xl text-base leading-relaxed text-white/62 sm:text-lg">
              A Premium Lub cresceu conectando produto certo, atendimento técnico e rede física. Hoje atua como um ecossistema automotivo para quem compra, revende, mantém frotas ou precisa de serviço especializado.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 grid auto-rows-fr gap-4 sm:grid-cols-2">
              <div className="flex h-full flex-col rounded-card bg-white/[0.04] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-icon bg-white/[0.07] text-white/78">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-white">Missão</h3>
                <p className="mt-3 text-base leading-relaxed text-white/62">
                  Oferecer soluções que movem pessoas e negócios com qualidade, confiança e atendimento próximo.
                </p>
              </div>
              <div className="flex h-full flex-col rounded-card bg-white/[0.04] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-icon bg-white/[0.07] text-white/78">
                  <Eye className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-white">Visão</h3>
                <p className="mt-3 text-base leading-relaxed text-white/62">
                  Ser uma das maiores referências em distribuição e soluções automotivas do Norte e Nordeste.
                </p>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default About;
