import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Wrench } from "lucide-react";
import Logo from "@/components/Logo";

function Footer() {
  return (
    <footer className="bg-[#0a0a0a]">
      <div className="mx-auto max-w-7xl px-5 pb-28 pt-12 lg:px-8 lg:pb-24">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr] lg:items-start">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/54">
              Soluções automotivas, atendimento técnico e distribuição regional para varejo,
              oficinas, frotas e revendas no Maranhão e Pará.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <a
                href="#"
                aria-label="Facebook"
                className="grid h-10 w-10 place-items-center rounded-icon bg-white/[0.04] text-white/58 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="grid h-10 w-10 place-items-center rounded-icon bg-white/[0.04] text-white/58 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
              Rede e contato
            </h4>
            <div className="min-w-0 space-y-4 text-sm text-white/62">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/55" />
                <span>BR-010, 23 - Jardim São Luís, Imperatriz - MA</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-white/55" />
                <span>(99) 98855-7318</span>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-white/55" />
                <span className="break-words">premium.marketing@premiumlub.com.br</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
              Atendimento
            </h4>
            <div className="grid gap-3">
              <div className="flex items-center gap-3 rounded-card bg-white/[0.035] px-4 py-3">
                <Clock className="h-4 w-4 text-white/55" />
                <span className="text-sm font-semibold text-white">Seg. a sáb.</span>
              </div>
              <div className="flex items-center gap-3 rounded-card bg-white/[0.035] px-4 py-3">
                <Phone className="h-4 w-4 text-white/55" />
                <span className="text-sm font-semibold text-white">(99) 98855-7318</span>
              </div>
              <div className="flex items-center gap-3 rounded-card bg-white/[0.035] px-4 py-3">
                <Wrench className="h-4 w-4 text-white/46" />
                <span className="text-sm font-semibold text-white">Suporte técnico</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6">
            <div className="grid gap-3 text-xs leading-relaxed text-white/55 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <p>
              &copy; {new Date().getFullYear()} Premium Lub. Todos os direitos reservados.
              <a href="/privacidade" className="ml-2 underline-offset-4 transition-colors hover:text-white hover:underline">
                Política de Privacidade
              </a>
            </p>
            <p className="lg:text-right">
              Comércio de Lubrificantes Peças e Serviços Sousa Gomes Ltda | CNPJ: 25.526.515/0001-50
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
