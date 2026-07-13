import {Facebook, Instagram, Mail, MapPin, Phone} from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from './Logo'

const stores = ['Imperatriz-MA', 'Açailândia-MA', 'Bacabal-MA', 'Balsas-MA', 'Pinheiro-MA', 'Santa Inês-MA', 'São Luís-MA', 'Ananindeua-PA']

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white/55">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 text-sm leading-relaxed max-w-xs">
              Referência na distribuição de lubrificantes, pneus, aditivos, filtros e ferramentas no Maranhão e Pará.
            </p>
            <div className="mt-5 flex gap-2">
              {[Instagram, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.05] hover:bg-[#f5c518] text-white/70 hover:text-[#0a0a0a] transition"
                  aria-label="Rede social"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Categorias</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/categoria/lubrificantes" className="hover:text-[#f5c518] transition">Lubrificantes</Link></li>
              <li><Link to="/categoria/pneus" className="hover:text-[#f5c518] transition">Pneus</Link></li>
              <li><Link to="/categoria/filtros" className="hover:text-[#f5c518] transition">Filtros</Link></li>
              <li><Link to="/categoria/aditivos" className="hover:text-[#f5c518] transition">Aditivos</Link></li>
              <li><Link to="/categoria/ferramentas" className="hover:text-[#f5c518] transition">Ferramentas</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Nossas Lojas</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {stores.map(s => (
                <li key={s} className="flex items-center gap-1.5">
                  <MapPin size={12} className="text-[#f5c518] shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Contato</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-[#f5c518] shrink-0" />
                (99) 98855-7318
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-[#f5c518] shrink-0" />
                premium.marketing@premiumlub.com.br
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="text-[#f5c518] shrink-0 mt-0.5" />
                BR-010, 23, Jardim São Luís – Imperatriz/MA
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <p>&copy; {new Date().getFullYear()} Premium Lub. Todos os direitos reservados. CNPJ: 25.526.515/0001-50</p>
          <p>Comércio de Lubrificantes Peças e Serviços Sousa Gomes Ltda</p>
        </div>
      </div>
    </footer>
  )
}
