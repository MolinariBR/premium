import { motion } from "framer-motion";
import { Boxes } from "lucide-react";
import { produtos } from "@/data/content";
import { cardHover, fadeUp, staggerContainer } from "@/lib/animations";

const productsViewport = { once: true, amount: 0.25 };

function Products() {
  return (
    <section id="produtos" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#0b0b0c]">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-20 lg:px-8 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={productsViewport}
            className="lg:h-fit"
          >
            <motion.span variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.22em] text-white/55">
              Portfólio
            </motion.span>
            <motion.h2 variants={fadeUp} className="mt-4 max-w-xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Linha completa para operação automotiva de verdade.
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-base leading-relaxed text-white/62 sm:text-lg">
              Um mix pensado para abastecer balcão, oficina, frotas e revendas com marcas fortes e categorias complementares.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 rounded-card bg-white/[0.04] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]">
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-icon bg-white/[0.08] text-white/82">
                  <Boxes className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-display text-xl font-extrabold text-white">6 categorias essenciais</div>
                  <p className="mt-2 text-sm leading-relaxed text-white/58">
                    Da lubrificação ao suporte técnico, o portfólio cobre diferentes necessidades do cliente automotivo.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={productsViewport}
            className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {produtos.map((product) => {
              const Icon = product.icon;

              return (
                <motion.article
                  key={product.title}
                  variants={fadeUp}
                  whileHover={cardHover}
                  className="group flex min-h-[13.5rem] flex-col rounded-card bg-[#151517] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_18px_50px_rgba(0,0,0,0.16)] transition-colors hover:bg-[#18181a]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-icon bg-white/[0.07] text-white/78 transition-colors group-hover:bg-white/[0.1] group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="mt-1 h-2 w-2 rounded-full bg-white/20 transition-colors group-hover:bg-[#f5c518]" />
                  </div>

                  <h3 className="mt-6 min-h-[3rem] font-display text-xl font-bold leading-tight text-white">
                    {product.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-white/56">{product.desc}</p>

                  <div className="mt-auto pt-5">
                    <span className="block h-px w-full bg-white/[0.07]" />
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Products;
