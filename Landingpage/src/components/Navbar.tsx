import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import Logo from "@/components/Logo";
import { navLinks } from "@/data/content";
import { quickTransition } from "@/lib/animations";

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#topo");
  const { scrollY } = useScroll();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const unsubscribe = scrollY.on("change", (latest) => {
      setScrolled(latest > 24);
    });
    return () => unsubscribe();
  }, [scrollY]);

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.querySelector(link.href))
      .filter((section): section is Element => Boolean(section));

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target.id) {
          setActiveHref(`#${visible.target.id}`);
        }
      },
      { rootMargin: "-32% 0px -52% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <motion.header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open
          ? "border-white/[0.08] bg-[#0a0a0a]/88 shadow-2xl shadow-black/20 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto grid h-[76px] max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-5 px-5 lg:px-8">
        <a
          href="#topo"
          aria-label="Premium Lub"
          onClick={closeMenu}
          className="rounded-icon outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
        >
          <Logo />
        </a>

        <nav className="hidden justify-center lg:flex" aria-label="Navegação principal">
          <div className="flex items-center gap-1 rounded-full border border-white/[0.06] bg-white/[0.035] p-1">
            {navLinks.map((link) => {
              const isActive = activeHref === link.href;

              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] ${
                    isActive
                      ? "bg-white/[0.09] text-white"
                      : "text-white/62 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="absolute inset-x-4 -bottom-1 mx-auto h-0.5 rounded-full bg-[#f5c518]"
                    />
                  )}
                </a>
              );
            })}
          </div>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="#produtos"
            className="inline-flex h-btn-sm items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.035] px-4 text-sm font-bold text-white/78 outline-none transition-colors hover:border-white/25 hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
          >
            <ShoppingBag className="h-4 w-4" />
            Loja
          </a>
          <a
            href="#contato"
            className="inline-flex h-btn items-center justify-center rounded-full bg-[#f5c518] px-5 text-sm font-bold text-[#0a0a0a] outline-none transition-colors hover:bg-[#ffd633] focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
          >
            Revenda
          </a>
        </div>

        <button
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          className="grid h-11 w-11 place-items-center justify-self-end rounded-full border border-white/[0.08] bg-white/[0.04] text-white outline-none transition-colors hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0.96, y: -8 }}
            animate={{ opacity: 1, scaleY: 1, y: 0 }}
            exit={{ opacity: 0, scaleY: 0.98, y: -6 }}
            transition={shouldReduceMotion ? { duration: 0 } : quickTransition}
            className="absolute inset-x-0 top-full origin-top overflow-hidden border-t border-white/[0.08] bg-[#0a0a0a]/96 shadow-2xl shadow-black/30 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto grid max-w-7xl gap-4 px-5 py-5">
              <nav className="grid gap-1" aria-label="Navegação mobile">
                {navLinks.map((link) => {
                  const isActive = activeHref === link.href;

                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={closeMenu}
                      aria-current={isActive ? "page" : undefined}
                      className={`rounded-card px-4 py-3 text-base font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] ${
                        isActive ? "bg-white/[0.09] text-white" : "text-white/72 hover:bg-white/[0.05] hover:text-white"
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>

              <div className="grid gap-3 border-t border-white/[0.08] pt-4">
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href="#produtos"
                    onClick={closeMenu}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.035] text-sm font-bold text-white"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Loja
                  </a>
                  <a
                    href="#contato"
                    onClick={closeMenu}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-[#f5c518] text-sm font-bold text-[#0a0a0a]"
                  >
                    Revenda
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export default Navbar;
